import Link from "next/link";
import { Routes } from "@/lib/routes";
import { site } from "@/lib/site";
import { MerchantOSLogo } from "@/ui/components/brand/MerchantOSLogo";
import { buttonVariants } from "@/ui/primitives/button";
import { Card, CardContent } from "@/ui/primitives/card";

export default function HomePage() {
  return (
    <main className="mx-auto flex max-w-2xl flex-1 flex-col justify-center gap-6 px-6 py-24">
      <div className="flex items-center gap-3">
        <MerchantOSLogo className="size-9" />
        <span className="font-semibold text-lg tracking-tight">
          {site.name}
        </span>
      </div>

      <h1 className="font-semibold text-4xl tracking-tight">
        eCommerce Analytics & Operations
      </h1>
      <p className="text-base text-muted-foreground">{site.description}</p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card className="bg-byewind-blue text-neutral-900">
          <CardContent className="p-4">
            <p className="font-semibold text-xs">Overview</p>
            <p className="mt-1 text-xs opacity-80">KPIs, Revenue & World Map</p>
          </CardContent>
        </Card>
        <Card className="bg-surface-card">
          <CardContent className="p-4">
            <p className="font-semibold text-xs">Orders & Customers</p>
            <p className="mt-1 text-muted-foreground text-xs">
              URL-synced tables & CRUD
            </p>
          </CardContent>
        </Card>
        <Card className="bg-byewind-purple text-neutral-900">
          <CardContent className="p-4">
            <p className="font-semibold text-xs">Feature Architecture</p>
            <p className="mt-1 text-xs opacity-80">
              Next.js 16 · MSW · Biome · Vitest
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Link href={Routes.dashboard} className={buttonVariants()}>
          Open Dashboard
        </Link>
        <Link
          href={Routes.login}
          className={buttonVariants({ variant: "outline" })}
        >
          Sign in
        </Link>
      </div>
    </main>
  );
}
