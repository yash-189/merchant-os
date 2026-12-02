"use server";

import { RedirectType, redirect } from "next/navigation";
import { ApiError, type FieldError } from "@/lib/http";
import { serverHttp } from "@/lib/http/server";
import { Routes } from "@/lib/routes";
import { clearSession, setSession } from "@/lib/session";
import { login as loginRequest, logout as logoutRequest } from "./api";
import { loginSchema } from "./schemas";
import { safeRedirectPath } from "./utils/safeRedirect";

// Server actions only because writing the session cookie needs the server.

export interface LoginState {
  error?: string;
  fieldErrors?: {
    email?: string;
    password?: string;
  };
  email?: string;
}

function mapIssuesToFieldErrors(
  issues: { path: PropertyKey[]; message: string }[],
): LoginState["fieldErrors"] {
  const fieldErrors: NonNullable<LoginState["fieldErrors"]> = {};
  for (const issue of issues) {
    const field = issue.path[0];
    if (field === "email" && !fieldErrors.email) {
      fieldErrors.email = issue.message;
    } else if (field === "password" && !fieldErrors.password) {
      fieldErrors.password = issue.message;
    }
  }
  return fieldErrors;
}

function mapApiFieldErrors(errors: FieldError[]): LoginState["fieldErrors"] {
  const fieldErrors: NonNullable<LoginState["fieldErrors"]> = {};
  for (const { field, message } of errors) {
    if (field === "email" || field === "password") {
      fieldErrors[field] = message;
    }
  }
  return Object.keys(fieldErrors).length ? fieldErrors : undefined;
}

export async function login(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return {
      fieldErrors: mapIssuesToFieldErrors(parsed.error.issues),
      error: parsed.error.issues[0]?.message,
      email,
    };
  }

  try {
    const session = await loginRequest(serverHttp, {
      email: parsed.data.email,
      password: parsed.data.password,
    });
    await setSession(session);
  } catch (error) {
    if (error instanceof ApiError) {
      return {
        error: error.message,
        fieldErrors: mapApiFieldErrors(error.fieldErrors),
        email,
      };
    }
    return {
      error: "Unable to sign in right now. Please try again.",
      email,
    };
  }

  redirect(safeRedirectPath(parsed.data.next), RedirectType.replace);
}

export async function logout() {
  // Sign out locally even if the backend is down.
  await logoutRequest(serverHttp).catch(() => undefined);
  await clearSession();
  redirect(Routes.login);
}
