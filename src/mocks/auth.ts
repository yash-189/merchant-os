import { createHmac, timingSafeEqual } from "node:crypto";
import { hasRole, type RoleKey } from "@/lib/rbac";
import { ACCESS_TOKEN_TTL_MS } from "./constants";
import { db } from "./db";
import { fail } from "./respond";

const REFRESH_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const TOKEN_SECRET =
  process.env.MOCK_AUTH_SECRET || "merchantos-demo-mock-secret-2026";

interface TokenPayload {
  uid: string;
  type: "access" | "refresh";
  exp: number;
  jti: string;
}

function getRevokedSet() {
  if (!db.revokedTokens) {
    db.revokedTokens = new Set<string>();
  }
  return db.revokedTokens;
}

function signToken(payload: TokenPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", TOKEN_SECRET)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyToken(
  token: string,
  expectedType: TokenPayload["type"],
): TokenPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = createHmac("sha256", TOKEN_SECRET)
    .update(encoded)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as TokenPayload;
    if (
      !payload?.uid ||
      payload.type !== expectedType ||
      typeof payload.exp !== "number" ||
      payload.exp < Date.now()
    ) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function issueSession(userId: string) {
  const now = Date.now();
  const accessToken = signToken({
    uid: userId,
    type: "access",
    exp: now + ACCESS_TOKEN_TTL_MS,
    jti: crypto.randomUUID(),
  });
  const refreshToken = signToken({
    uid: userId,
    type: "refresh",
    exp: now + REFRESH_TTL_MS,
    jti: crypto.randomUUID(),
  });
  db.accessTokens.set(accessToken, {
    userId,
    expiresAt: now + ACCESS_TOKEN_TTL_MS,
  });
  db.refreshTokens.set(refreshToken, userId);
  return { accessToken, refreshToken };
}

export function revokeToken(token: string) {
  getRevokedSet().add(token);
  db.accessTokens.delete(token);
  db.refreshTokens.delete(token);
}

export function bearerToken(request: Request) {
  return request.headers.get("authorization")?.replace(/^Bearer /, "");
}

// Returns the signed-in user, or null when the access token is missing,
// revoked, or expired. Falls back to stateless HMAC verification so tokens
// remain valid across Vercel serverless function instances.
export function currentUser(request: Request) {
  const token = bearerToken(request);
  if (!token || getRevokedSet().has(token)) return null;

  const session = db.accessTokens.get(token);
  if (session) {
    if (session.expiresAt < Date.now()) return null;
    return db.users.find((user) => user.id === session.userId) ?? null;
  }

  const payload = verifyToken(token, "access");
  if (!payload) return null;
  return db.users.find((user) => user.id === payload.uid) ?? null;
}

export function requireRole(request: Request, allowed: readonly RoleKey[]) {
  const user = currentUser(request);
  if (!user) {
    return { error: fail(401, "UNAUTHORIZED", "Sign in to continue.") };
  }
  if (!hasRole(user.role, allowed)) {
    return {
      error: fail(
        403,
        "FORBIDDEN",
        "You don't have permission to access this resource.",
      ),
    };
  }
  return { user };
}
