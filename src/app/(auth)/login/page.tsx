import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/features/auth";
import { safeRedirectPath } from "@/features/auth/utils/safeRedirect";
import { env } from "@/lib/env";
import { Routes } from "@/lib/routes";
import { getRefreshToken } from "@/lib/session";
import { site } from "@/lib/site";
import { DEMO_ACCOUNTS } from "@/mocks/constants";
import { MerchantOSLogo } from "@/ui/components/brand/MerchantOSLogo";
import { ThemeToggle } from "@/ui/components/theme/ThemeToggle";
import { Skeleton } from "@/ui/primitives/skeleton";

export const metadata: Metadata = { title: "Sign in" };

interface LoginPageProps {
  searchParams: Promise<{ next?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  if (await getRefreshToken()) {
    const { next } = await searchParams;
    redirect(safeRedirectPath(next));
  }
  return (
    <div className="relative flex min-h-dvh w-full flex-col bg-background">
      <header className="flex items-center justify-between px-6 py-5 sm:px-8">
        <Link
          href={Routes.home}
          className="inline-flex items-center gap-1.5 text-muted-foreground text-xs transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back</span>
        </Link>
        <ThemeToggle />
      </header>

      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-6 pb-16">
        <div className="mb-8 flex flex-col gap-3">
          <MerchantOSLogo className="size-8" />
          <div className="space-y-1">
            <h1 className="font-semibold text-xl tracking-tight">
              Sign in to {site.name}
            </h1>
            <p className="text-muted-foreground text-sm">
              Enter your credentials to open your workspace.
            </p>
          </div>
        </div>

        <Suspense fallback={<Skeleton className="h-64 w-full rounded-lg" />}>
          <LoginForm demoAccounts={env.isMocking ? DEMO_ACCOUNTS : undefined} />
        </Suspense>
      </main>
    </div>
  );
}
