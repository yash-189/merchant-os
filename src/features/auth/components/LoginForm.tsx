"use client";

import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { type KeyboardEvent, useActionState, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/primitives/button";
import { Input } from "@/ui/primitives/input";
import { Label } from "@/ui/primitives/label";
import { type LoginState, login } from "../actions";
import type { DemoAccountOption } from "../schemas";

interface LoginFormProps {
  demoAccounts?: readonly DemoAccountOption[];
}

export function LoginForm({ demoAccounts = [] }: LoginFormProps) {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? "";
  const defaultAccount = demoAccounts[0];

  const [state, action, isPending] = useActionState<LoginState, FormData>(
    login,
    {},
  );
  const [email, setEmail] = useState(
    state.email ?? defaultAccount?.email ?? "",
  );
  const [password, setPassword] = useState(defaultAccount?.password ?? "");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);

  const emailError = state.fieldErrors?.email;
  const passwordError = state.fieldErrors?.password;

  const handlePasswordKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (typeof event.getModifierState === "function") {
      setCapsLockOn(event.getModifierState("CapsLock"));
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <form
        action={action}
        noValidate
        aria-busy={isPending}
        className="flex flex-col gap-4"
      >
        <input type="hidden" name="next" value={nextPath} />

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email" className="font-medium text-xs">
            Email
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="name@company.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={isPending}
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? "email-error" : undefined}
            className="h-10 rounded-lg bg-background px-3 text-sm"
            required
          />
          {emailError && (
            <p
              id="email-error"
              role="alert"
              className="text-destructive text-xs"
            >
              {emailError}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="font-medium text-xs">
              Password
            </Label>
            {capsLockOn && (
              <span className="text-[11px] text-amber-600 dark:text-amber-400">
                Caps Lock on
              </span>
            )}
          </div>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              onKeyDown={handlePasswordKey}
              onKeyUp={handlePasswordKey}
              disabled={isPending}
              aria-invalid={Boolean(passwordError)}
              aria-describedby={passwordError ? "password-error" : undefined}
              className="h-10 rounded-lg bg-background pr-10 pl-3 text-sm"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              disabled={isPending}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-muted-foreground transition-colors hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
          {passwordError && (
            <p
              id="password-error"
              role="alert"
              className="text-destructive text-xs"
            >
              {passwordError}
            </p>
          )}
        </div>

        {state.error && !emailError && !passwordError && (
          <div
            role="alert"
            aria-live="polite"
            className="flex items-center gap-2 rounded-lg border border-destructive/25 bg-destructive/8 px-3 py-2 text-destructive text-xs"
          >
            <AlertCircle className="size-3.5 shrink-0" />
            <span>{state.error}</span>
          </div>
        )}

        <Button
          type="submit"
          disabled={isPending}
          className="mt-1 h-10 w-full rounded-lg font-medium text-sm"
        >
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>Signing in…</span>
            </>
          ) : (
            <span>Sign in</span>
          )}
        </Button>
      </form>

      {demoAccounts.length > 0 && (
        <div className="flex flex-col gap-2 border-t pt-4">
          <p className="text-muted-foreground text-xs">
            Quick fill demo account
          </p>
          <div className="grid grid-cols-1 gap-2">
            {demoAccounts.map((account) => {
              const active =
                email.trim().toLowerCase() === account.email.toLowerCase();
              return (
                <button
                  key={account.id}
                  type="button"
                  disabled={isPending}
                  onClick={() => {
                    setEmail(account.email);
                    setPassword(account.password);
                  }}
                  className={cn(
                    "flex flex-col gap-0.5 rounded-lg border px-3 py-2 text-left transition-colors",
                    active
                      ? "border-foreground/30 bg-secondary text-foreground"
                      : "border-border bg-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-foreground text-xs">
                      {account.name}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {account.role}
                    </span>
                  </div>
                  {account.accessSummary && (
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      {account.accessSummary}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
