"use client";

import {
  BarChart3,
  ChevronDown,
  ChevronRight,
  Package,
  PieChart,
  Settings,
  ShoppingBag,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Routes } from "@/lib/routes";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { MerchantOSLogo } from "@/ui/components/brand/MerchantOSLogo";
import {
  type NavItemConfig,
  SIDEBAR_FAVORITES,
  SIDEBAR_RECENTLY,
  SIDEBAR_SECTIONS,
} from "./navigation";

interface AppSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const ICONS = {
  pie: PieChart,
  bag: ShoppingBag,
  users: Users,
  chart: BarChart3,
  package: Package,
  settings: Settings,
} as const;

export function AppSidebar({ isOpen, onClose }: AppSidebarProps) {
  const pathname = usePathname();
  const [activeTab, setActiveTab] = useState<"favorites" | "recently">(
    "favorites",
  );
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const section of SIDEBAR_SECTIONS) {
      for (const item of section.items) {
        if (item.defaultExpanded) {
          initial[item.id] = true;
        }
      }
    }
    return initial;
  });

  const quickLinks =
    activeTab === "favorites" ? SIDEBAR_FAVORITES : SIDEBAR_RECENTLY;

  const isRouteActive = (href: string) =>
    pathname === href ||
    (href !== Routes.dashboard && pathname.startsWith(`${href}/`));

  const toggleGroup = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/25 backdrop-blur-xs md:hidden"
        />
      )}

      <aside
        aria-label="Primary Navigation"
        className={cn(
          "fixed top-0 left-0 z-50 flex h-dvh w-56 flex-col border-r bg-sidebar transition-transform duration-200 ease-out md:static md:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full md:hidden",
        )}
      >
        <div className="flex h-17 shrink-0 items-center gap-2.5 px-5">
          <Link
            href={Routes.dashboard}
            className="flex items-center gap-2.5 rounded-lg focus-visible:outline-2"
          >
            <MerchantOSLogo className="size-6" />
            <span className="font-semibold text-sm tracking-tight">
              {site.name}
            </span>
          </Link>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-4 pb-6">
          <section className="space-y-1">
            <div className="flex items-center gap-2 px-2 pb-1">
              <button
                type="button"
                onClick={() => setActiveTab("favorites")}
                className={cn(
                  "rounded px-1.5 py-0.5 text-sm transition-colors",
                  activeTab === "favorites"
                    ? "text-foreground/50"
                    : "text-foreground/25 hover:text-foreground/45",
                )}
              >
                Favorites
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("recently")}
                className={cn(
                  "rounded px-1.5 py-0.5 text-sm transition-colors",
                  activeTab === "recently"
                    ? "text-foreground/50"
                    : "text-foreground/25 hover:text-foreground/45",
                )}
              >
                Recently
              </button>
            </div>

            {quickLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm transition-colors hover:bg-sidebar-accent",
                  isRouteActive(link.href) && "bg-sidebar-accent font-medium",
                )}
              >
                <span className="size-1.5 shrink-0 rounded-full bg-foreground/25" />
                <span>{link.name}</span>
              </Link>
            ))}
          </section>

          {SIDEBAR_SECTIONS.map((section) => (
            <section key={section.id} className="space-y-1">
              <p className="px-2.5 pb-1 text-muted-foreground text-xs">
                {section.title}
              </p>
              {section.items.map((item) => (
                <SidebarNavItem
                  key={item.id}
                  item={item}
                  isExpanded={Boolean(expanded[item.id])}
                  isRouteActive={isRouteActive}
                  onToggle={() => toggleGroup(item.id)}
                  onNavigate={onClose}
                />
              ))}
            </section>
          ))}
        </div>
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
          className="flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-sidebar-accent"
        >
          {isExpanded ? (
            <ChevronDown className="size-3.5 shrink-0 text-foreground/35" />
          ) : (
            <ChevronRight className="size-3.5 shrink-0 text-foreground/35" />
          )}
          <Icon className="size-4 shrink-0 text-foreground/80" />
          <span className="truncate">{item.name}</span>
        </button>

        {isExpanded && (
          <div className="mt-0.5 space-y-0.5 pl-6">
            {item.children.map((child) => {
              const active = isRouteActive(child.href);
              return (
                <Link
                  key={child.href}
                  href={child.href}
                  onClick={onNavigate}
                  className={cn(
                    "relative flex items-center rounded-lg px-3 py-1.5 text-sm transition-colors hover:bg-sidebar-accent",
                    active && "bg-sidebar-accent font-medium",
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
        "relative flex items-center gap-2 rounded-lg py-1.5 pr-2.5 pl-6 text-sm transition-colors hover:bg-sidebar-accent",
        active && "bg-sidebar-accent font-medium",
      )}
    >
      {active && (
        <span className="absolute top-1/2 left-0 h-4 w-1 -translate-y-1/2 rounded-full bg-primary" />
      )}
      <Icon className="size-4 shrink-0 text-foreground/80" />
      <span className="truncate">{item.name}</span>
    </Link>
  );
}
