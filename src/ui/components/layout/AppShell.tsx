"use client";

import type * as React from "react";
import { useState } from "react";
import { AppHeader } from "./AppHeader";
import { AppSidebar } from "./AppSidebar";
import { RightActivityPanel } from "./RightActivityPanel";

interface AppShellProps {
  children: React.ReactNode;
  logoutAction: () => Promise<void>;
}

export function AppShell({ children, logoutAction }: AppShellProps) {
  const [isLeftOpen, setIsLeftOpen] = useState(true);
  const [isRightOpen, setIsRightOpen] = useState(true);

  return (
    <div className="flex min-h-dvh w-full bg-background text-foreground">
      <AppSidebar isOpen={isLeftOpen} onClose={() => setIsLeftOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader
          onToggleLeft={() => setIsLeftOpen((prev) => !prev)}
          onToggleRight={() => setIsRightOpen((prev) => !prev)}
          isRightOpen={isRightOpen}
          logoutAction={logoutAction}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7">
          {children}
        </main>
      </div>

      <RightActivityPanel
        isOpen={isRightOpen}
        onClose={() => setIsRightOpen(false)}
      />
    </div>
  );
}
