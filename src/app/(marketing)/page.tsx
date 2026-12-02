import Link from "next/link";
import { Routes } from "@/lib/routes";
import { getRefreshToken } from "@/lib/session";
import { site } from "@/lib/site";
import { DEMO_ACCOUNTS } from "@/mocks/constants";
import { MerchantOSLogo } from "@/ui/components/brand/MerchantOSLogo";
import { ThemeToggle } from "@/ui/components/theme/ThemeToggle";
import { buttonVariants } from "@/ui/primitives/button";
import { Card, CardContent } from "@/ui/primitives/card";

const HIGHLIGHTS = [
  {
    title: "Commerce & Orders",
    description:
      "Track order fulfillment, customer profiles, and catalog SKUs with real-time revenue analytics.",
    cardClass: "bg-byewind-blue text-neutral-900",
    bodyClass: "opacity-85",
  },
  {
    title: "Stock & PO Restock",
    description:
      "Manage warehouses and suppliers. Receiving a purchase order automatically restocks products.",
    cardClass: "bg-surface-card",
    bodyClass: "text-muted-foreground",
  },
  {
    title: "Billing, Growth & Audit",
    description:
      "Handle GST invoices, payouts, discount codes, team roles, and an automatic activity audit log.",
    cardClass: "bg-byewind-purple text-neutral-900",
    bodyClass: "opacity-85",
  },
] as const;

export default async function HomePage() {
  const isSignedIn = Boolean(await getRefreshToken());

  return (
    <main className="mx-auto flex max-w-2xl flex-1 flex-col justify-center gap-6 px-6 py-24">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <MerchantOSLogo className="size-9" />
          <span className="font-semibold text-lg tracking-tight">
            {site.name}
          </span>
        </div>
        <ThemeToggle />
      </div>

      <div className="space-y-2.5">
        <h1 className="font-semibold text-3xl tracking-tight sm:text-4xl">
          eCommerce Operations &amp; Analytics
        </h1>
        <p className="text-base text-muted-foreground leading-relaxed">
          Manage orders, inventory, GST billing, and team permissions in one
          workspace. Preloaded with live INR store data you can edit anytime.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {HIGHLIGHTS.map((item) => (
          <Card key={item.title} className={item.cardClass}>
            <CardContent className="p-4">
              <p className="font-semibold text-xs">{item.title}</p>
              <p className={`mt-1.5 text-xs leading-relaxed ${item.bodyClass}`}>
                {item.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {DEMO_ACCOUNTS.map((account) => (
          <div
            key={account.id}
            className="rounded-xl border bg-surface-card p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-xs">{account.name}</p>
              <span className="text-[11px] text-muted-foreground">
                {account.role}
              </span>
            </div>
            <p className="mt-1 text-muted-foreground text-xs leading-relaxed">
              {account.accessSummary}
            </p>
          </div>
        ))}
      </div>

      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={Routes.dashboard}
            className={buttonVariants({ size: "lg", className: "h-10 px-5" })}
          >
            Open Dashboard
          </Link>
          {!isSignedIn && (
            <Link
              href={Routes.login}
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className: "h-10 px-5",
              })}
            >
              Sign in
            </Link>
          )}
        </div>
        {!isSignedIn && (
          <p className="text-muted-foreground text-xs">
            Interactive demo: use the 1-click demo login on the sign-in screen
            to try every flow.
          </p>
        )}
      </div>
    </main>
  );
}
