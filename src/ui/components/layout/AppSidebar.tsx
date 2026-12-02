"use client";

import {
  Boxes,
  ChevronDown,
  ChevronRight,
  Megaphone,
  PieChart,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { type CurrentUser, canAccessRoute, roleLabel } from "@/lib/rbac";
import { Routes } from "@/lib/routes";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { MerchantOSLogo } from "@/ui/components/brand/MerchantOSLogo";
import {
  type NavIconKey,
  type NavItemConfig,
  SIDEBAR_FAVORITES,
  SIDEBAR_RECENTLY,
  SIDEBAR_SECTIONS,
} from "./navigation";

interface AppSidebarProps {
  isDesktopOpen: boolean;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  currentUser?: CurrentUser | null;
}

const ICONS: Record<NavIconKey, typeof PieChart> = {
  pie: PieChart,
  bag: ShoppingBag,
  boxes: Boxes,
  wallet: Wallet,
  megaphone: Megaphone,
  shield: ShieldCheck,
  settings: Settings,
};

const ALL_NAV_HREFS = SIDEBAR_SECTIONS.flatMap((section) =>
  section.items.flatMap((item) => {
    if (item.children?.length) {
      return item.children.map((child) => child.href);
    }
    return item.href ? [item.href] : [];
  }),
);

function findActiveHref(pathname: string) {
  return ALL_NAV_HREFS.filter(
    (href) =>
      pathname === href ||
      (href !== Routes.dashboard && pathname.startsWith(`${href}/`)),
  ).sort((a, b) => b.length - a.length)[0];
}

export function AppSidebar({
  isDesktopOpen,
  isMobileOpen,
  onCloseMobile,
  currentUser,
}: AppSidebarProps) {
  const pathname = usePathname();
  const activeHref = findActiveHref(pathname);
  const [activeTab, setActiveTab] = useState<"favorites" | "recently">(
    "favorites",
  );
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const section of SIDEBAR_SECTIONS) {
      for (const item of section.items) {
        const hasActiveChild = item.children?.some(
          (child) => child.href === activeHref,
        );
        if (item.defaultExpanded || hasActiveChild) {
          initial[item.id] = true;
        }
      }
    }
    return initial;
  });

  const userRole = currentUser?.role;
  const quickLinks = (
    activeTab === "favorites" ? SIDEBAR_FAVORITES : SIDEBAR_RECENTLY
  ).filter((link) => canAccessRoute(userRole, link.href));

  const visibleSections = SIDEBAR_SECTIONS.map((section) => ({
    ...section,
    items: section.items
      .map((item) => {
        if (item.children?.length) {
          const allowedChildren = item.children.filter((child) =>
            canAccessRoute(userRole, child.href),
          );
          return allowedChildren.length
            ? { ...item, children: allowedChildren }
            : null;
        }
        return item.href && canAccessRoute(userRole, item.href) ? item : null;
      })
      .filter((item): item is NavItemConfig => item !== null),
  })).filter((section) => section.items.length > 0);

  const isRouteActive = (href: string) => href === activeHref;

  const toggleGroup = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <>
      {isMobileOpen && (
        <button
          type="button"
          aria-label="Close navigation sidebar"
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-xs md:hidden"
        />
      )}

      <aside
        aria-label="Primary Navigation"
        className={cn(
          "fixed top-0 left-0 z-50 flex h-dvh w-52 shrink-0 flex-col border-border border-r bg-background transition-transform duration-200 ease-out md:sticky md:top-0 md:z-auto md:translate-x-0",
          isMobileOpen ? "translate-x-0" : "-translate-x-full",
          !isDesktopOpen && "md:hidden",
        )}
      >
        <div className="flex shrink-0 items-center gap-2 p-4">
          <Link
            href={Routes.dashboard}
            onClick={onCloseMobile}
            className="flex items-center gap-2 rounded focus-visible:outline-2"
          >
            <MerchantOSLogo className="size-6" />
            <span className="font-normal text-sm tracking-tight">
              {site.name}
            </span>
          </Link>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-4">
          <section className="flex flex-col gap-1 pb-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setActiveTab("favorites")}
                className={cn(
                  "rounded px-2 py-1 text-sm transition-colors",
                  activeTab === "favorites"
                    ? "font-medium text-foreground/80"
                    : "text-muted-foreground hover:text-foreground/75",
                )}
              >
                Favorites
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("recently")}
                className={cn(
                  "rounded px-2 py-1 text-sm transition-colors",
                  activeTab === "recently"
                    ? "font-medium text-foreground/80"
                    : "text-muted-foreground hover:text-foreground/75",
                )}
              >
                Recently
              </button>
            </div>

            {quickLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={onCloseMobile}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-2 py-1 text-sm transition-colors hover:bg-sidebar-accent",
                  isRouteActive(link.href) && "bg-sidebar-accent font-medium",
                )}
              >
                <span className="size-1.5 shrink-0 rounded-full bg-muted-foreground/50" />
                <span>{link.name}</span>
              </Link>
            ))}
          </section>

          {visibleSections.map((section) => (
            <section key={section.id} className="flex flex-col gap-1 pb-2">
              <p className="pl-3 font-medium text-muted-foreground text-xs">
                {section.title}
              </p>
              {section.items.map((item) => (
                <SidebarNavItem
                  key={item.id}
                  item={item}
                  isExpanded={Boolean(expanded[item.id])}
                  isRouteActive={isRouteActive}
                  onToggle={() => toggleGroup(item.id)}
                  onNavigate={onCloseMobile}
                />
              ))}
            </section>
          ))}
        </div>

        {currentUser && (
          <div className="shrink-0 border-t px-4 py-3">
            <p className="truncate font-medium text-xs">{currentUser.name}</p>
            <p className="truncate text-[11px] text-muted-foreground">
              {roleLabel(currentUser.role)}
            </p>
          </div>
        )}
      </aside>
    </>
  );
}

interface SidebarNavItemProps {
  item: NavItemConfig;
  isExpanded: boolean;
  isRouteActive: (href: string) => boolean;
  onToggle: () => void;
  onNavigate: () => void;
}

function SidebarNavItem({
  item,
  isExpanded,
  isRouteActive,
  onToggle,
  onNavigate,
}: SidebarNavItemProps) {
  const Icon = ICONS[item.icon];
  const hasChildren = Boolean(item.children?.length);

  if (hasChildren && item.children) {
    return (
      <div>
        <button
          type="button"
          onClick={onToggle}
          className="flex w-full items-center gap-1 rounded-lg px-2 py-1 text-sm transition-colors hover:bg-foreground/5"
        >
          {isExpanded ? (
            <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
          ) : (
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
          )}
          <Icon className="size-4 shrink-0" />
          <span className="truncate">{item.name}</span>
        </button>

        {isExpanded && (
          <div className="mt-0.5 space-y-0.5">
            {item.children.map((child) => {
              const active = isRouteActive(child.href);
              return (
                <Link
                  key={child.href}
                  href={child.href}
                  onClick={onNavigate}
                  className={cn(
                    "relative flex items-center rounded-lg py-1 pr-2 pl-10 text-sm transition-colors hover:bg-foreground/5",
                    active && "bg-foreground/5",
                  )}
                >
                  {active && (
                    <span className="absolute top-1/2 left-0 h-4 w-1 -translate-y-1/2 rounded-full bg-primary" />
                  )}
                  <span className="truncate">{child.name}</span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  const href = item.href ?? Routes.dashboard;
  const active = isRouteActive(href);

  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "relative flex items-center gap-1.5 rounded-lg py-1 pr-2 pl-7 text-sm transition-colors hover:bg-foreground/5",
        active && "bg-foreground/5",
      )}
    >
      {active && (
        <span className="absolute top-1/2 left-0 h-4 w-1 -translate-y-1/2 rounded-full bg-primary" />
      )}
      <Icon className="size-4 shrink-0" />
      <span className="truncate">{item.name}</span>
    </Link>
  );
}
