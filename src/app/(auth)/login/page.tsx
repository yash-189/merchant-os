import type { Metadata } from "next";
import { LoginForm } from "@/features/auth";
import { env } from "@/lib/env";
import { site } from "@/lib/site";
import { DEMO_CREDENTIALS } from "@/mocks/constants";
import { MerchantOSLogo } from "@/ui/components/brand/MerchantOSLogo";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 px-6">
      <div className="flex items-center gap-2.5">
        <MerchantOSLogo className="size-7" />
        <span className="font-semibold text-base tracking-tight">
          {site.name}
        </span>
      </div>
      <h1 className="font-semibold text-2xl tracking-tight">Sign in</h1>
      {env.isMocking && (
        <p className="rounded-md border bg-muted px-3 py-2 text-muted-foreground text-sm">
          Demo account: <strong>{DEMO_CREDENTIALS.email}</strong> /{" "}
          <strong>{DEMO_CREDENTIALS.password}</strong>
        </p>
      )}
      <LoginForm />
    </main>
  );
}
