"use client";

import {
  History,
  LogOut,
  PanelLeft,
  PanelRight,
  Search,
  Star,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useState } from "react";
import { canAccessRoute } from "@/lib/rbac";
import { Routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/ui/components/theme/ThemeToggle";
import { Button, buttonVariants } from "@/ui/primitives/button";
import { resolveBreadcrumbs } from "./navigation";

interface AppHeaderProps {
  onToggleLeft: () => void;
  onToggleRight: () => void;
  isRightOpen: boolean;
  userRole?: string;
  notificationsMenu?: ReactNode;
  logoutAction: () => Promise<void>;
}

export function AppHeader({
  onToggleLeft,
  onToggleRight,
  isRightOpen,
  userRole,
  notificationsMenu,
  logoutAction,
}: AppHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [starred, setStarred] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const breadcrumbs = resolveBreadcrumbs(pathname);

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    const query = searchValue.trim();
    if (!query) return;
    router.push(`${Routes.orders}?search=${encodeURIComponent(query)}`);
  };

  return (
    <header className="flex h-17 shrink-0 items-center justify-between gap-3 border-b bg-background px-4 sm:px-7">
      <div className="flex items-center gap-1.5 sm:gap-2">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onToggleLeft}
          aria-label="Toggle left sidebar"
        >
          <PanelLeft className="size-4" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={() => setStarred((prev) => !prev)}
          aria-label={starred ? "Remove from favorites" : "Add to favorites"}
        >
          <Star
            className={cn("size-4", starred && "fill-amber-400 text-amber-400")}
          />
        </Button>

        <nav
          aria-label="Breadcrumb"
          className="hidden items-center gap-2 text-sm sm:flex"
        >
          <span className="text-muted-foreground">{breadcrumbs.section}</span>
          <span className="text-muted-foreground">/</span>
          <span className="font-medium text-foreground">
            {breadcrumbs.page}
          </span>
        </nav>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <form onSubmit={handleSearch} className="relative hidden sm:block">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            placeholder="Search orders..."
            aria-label="Search orders"
            className="h-7 w-40 rounded-md bg-secondary pr-8 pl-8 text-xs outline-none transition-colors placeholder:text-muted-foreground focus:ring-1 focus:ring-ring"
          />
          <kbd className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-[10px] text-muted-foreground">
            ⌘/
          </kbd>
        </form>

        <div className="flex items-center gap-1">
          <ThemeToggle />

          {canAccessRoute(userRole, Routes.auditLog) && (
            <Link
              href={Routes.auditLog}
              aria-label="Audit log"
              title="Audit log"
              aria-current={pathname === Routes.auditLog ? "page" : undefined}
              className={cn(
                buttonVariants({ variant: "ghost", size: "icon-sm" }),
                pathname === Routes.auditLog && "bg-muted text-foreground",
              )}
            >
              <History className="size-4" />
            </Link>
          )}

          {notificationsMenu}

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onToggleRight}
            aria-pressed={isRightOpen}
            aria-label={
              isRightOpen ? "Hide activity panel" : "Show activity panel"
            }
            title={isRightOpen ? "Hide activity panel" : "Show activity panel"}
            className={cn(isRightOpen && "xl:bg-muted/70 xl:text-foreground")}
          >
            <PanelRight className="size-4" />
          </Button>

          <form action={logoutAction}>
            <Button
              type="submit"
              variant="ghost"
              size="icon-sm"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="size-4" />
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
