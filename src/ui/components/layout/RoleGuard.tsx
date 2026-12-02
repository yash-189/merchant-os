"use client";

import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { canAccessRoute, roleLabel } from "@/lib/rbac";
import { Routes } from "@/lib/routes";
import { buttonVariants } from "@/ui/primitives/button";
import { Card, CardContent } from "@/ui/primitives/card";

interface RoleGuardProps {
  userRole?: string;
  children: ReactNode;
}

export function RoleGuard({ userRole, children }: RoleGuardProps) {
  const pathname = usePathname();

  if (canAccessRoute(userRole, pathname)) {
    return <>{children}</>;
  }

  return (
    <div className="flex flex-1 items-center justify-center py-16">
      <Card className="w-full max-w-md border bg-surface-card">
        <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
          <span className="flex size-10 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <ShieldAlert className="size-5" />
          </span>
          <div className="space-y-1">
            <h1 className="font-semibold text-base">Access restricted</h1>
            <p className="text-muted-foreground text-xs leading-relaxed">
              Your current role ({roleLabel(userRole)}) does not have permission
              to open this module.
            </p>
          </div>
          <Link
            href={Routes.dashboard}
            className={buttonVariants({ size: "sm" })}
          >
            Back to Dashboard
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
