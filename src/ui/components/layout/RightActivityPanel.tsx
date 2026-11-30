"use client";

import type * as React from "react";
import { cn } from "@/lib/utils";

interface RightActivityPanelProps {
  isDesktopOpen: boolean;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  children: React.ReactNode;
}

export function RightActivityPanel({
  isDesktopOpen,
  isMobileOpen,
  onCloseMobile,
  children,
}: RightActivityPanelProps) {
  return (
    <>
      {isMobileOpen && (
        <button
          type="button"
          aria-label="Close activity panel"
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/25 backdrop-blur-xs xl:hidden"
        />
      )}

      <aside
        aria-label="Notifications and Activity"
        className={cn(
          "fixed top-0 right-0 z-50 flex h-dvh w-72 shrink-0 flex-col border-l bg-background transition-transform duration-200 ease-out xl:sticky xl:top-0 xl:z-auto xl:translate-x-0",
          isMobileOpen ? "translate-x-0" : "translate-x-full",
          !isDesktopOpen && "xl:hidden",
        )}
      >
        {children}
      </aside>
    </>
  );
}
