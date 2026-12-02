import { HttpResponse, http } from "msw";
import {
  bearerToken,
  currentUser,
  issueSession,
  revokeToken,
  verifyToken,
} from "../auth";
import { db } from "../db";
import { fail, ok } from "../respond";

const MAX_FAILED_ATTEMPTS = 5;

function validateCredentials(email: string, password: string) {
  const errors: { field: string; message: string }[] = [];
  if (!email) errors.push({ field: "email", message: "Email is required." });
  if (!password) {
    errors.push({ field: "password", message: "Password is required." });
  }
  return errors;
}

function getLoginAttemptsMap() {
  if (!db.loginAttempts) {
    db.loginAttempts = new Map<string, number>();
  }
  return db.loginAttempts;
}

export function authHandlers(baseUrl: string) {
  return [
    http.post(`${baseUrl}/auth/login`, async ({ request }) => {
      const body = (await request.json().catch(() => ({}))) as {
        email?: string;
        password?: string;
      };
      const email = body.email?.trim().toLowerCase() ?? "";
      const password = body.password ?? "";
      const validationErrors = validateCredentials(email, password);

      if (validationErrors.length) {
        return fail(
          422,
          "VALIDATION_FAILED",
          "Email and password are required.",
          validationErrors,
        );
      }

      const attemptsMap = getLoginAttemptsMap();
      const attempts = attemptsMap.get(email) ?? 0;
      if (attempts >= MAX_FAILED_ATTEMPTS) {
        return fail(
          429,
          "TOO_MANY_REQUESTS",
          "Too many failed sign-in attempts. Please wait a moment and try again.",
        );
      }

      const user = db.users.find(
        (candidate) =>
          candidate.email === email && candidate.password === password,
      );
      if (!user) {
        attemptsMap.set(email, attempts + 1);
        return fail(
          401,
          "INVALID_CREDENTIALS",
          "Email or password is incorrect.",
        );
      }

      attemptsMap.delete(email);
      return ok(issueSession(user.id));
    }),

    http.post(`${baseUrl}/auth/refresh`, async ({ request }) => {
      const { refreshToken } = (await request.json()) as {
        refreshToken?: string;
      };
      if (!refreshToken || db.revokedTokens?.has(refreshToken)) {
        return fail(401, "SESSION_REVOKED", "Your session has ended.");
      }
      const userId =
        db.refreshTokens.get(refreshToken) ??
        verifyToken(refreshToken, "refresh")?.uid;
      if (!userId) {
        return fail(401, "SESSION_REVOKED", "Your session has ended.");
      }
      // Rotate: a refresh token works once.
      revokeToken(refreshToken);
      return ok(issueSession(userId));
    }),

    http.post(`${baseUrl}/auth/logout`, ({ request }) => {
      const token = bearerToken(request);
      if (token) revokeToken(token);
      return new HttpResponse(null, { status: 204 });
    }),

    http.get(`${baseUrl}/auth/me`, ({ request }) => {
      const user = currentUser(request);
      if (!user) return fail(401, "UNAUTHORIZED", "Sign in to continue.");
      return ok({
        id: user.id,
        name: user.name,
        role: user.role,
        email: user.email,
      });
    }),
  ];
}
