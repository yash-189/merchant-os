"use client";

import { useQuery } from "@tanstack/react-query";
import type * as React from "react";
import { useState } from "react";
import { clientHttp, Endpoints } from "@/lib/http";
import type { CurrentUser } from "@/lib/rbac";
import { AppHeader } from "./AppHeader";
import { AppSidebar } from "./AppSidebar";
import { RightActivityPanel } from "./RightActivityPanel";
import { RoleGuard } from "./RoleGuard";

interface AppShellProps {
  children: React.ReactNode;
  rightPanel: React.ReactNode;
  notificationsMenu?: React.ReactNode;
  initialUser?: CurrentUser | null;
  logoutAction: () => Promise<void>;
}

export function AppShell({
  children,
  rightPanel,
  notificationsMenu,
  initialUser,
  logoutAction,
}: AppShellProps) {
  const { data: currentUser } = useQuery({
    queryKey: ["auth", "me"],
    queryFn: () => clientHttp.get<CurrentUser>(Endpoints.auth.me),
    initialData: initialUser ?? undefined,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  const [isLeftDesktopOpen, setIsLeftDesktopOpen] = useState(true);
  const [isLeftMobileOpen, setIsLeftMobileOpen] = useState(false);
  const [isRightDesktopOpen, setIsRightDesktopOpen] = useState(true);
  const [isRightMobileOpen, setIsRightMobileOpen] = useState(false);

  const toggleLeft = () => {
    if (window.innerWidth < 768) {
      setIsLeftMobileOpen((prev) => !prev);
      return;
    }
    setIsLeftDesktopOpen((prev) => !prev);
  };

  const toggleRight = () => {
    if (window.innerWidth < 1280) {
      setIsRightMobileOpen((prev) => !prev);
      return;
    }
    setIsRightDesktopOpen((prev) => !prev);
  };

  return (
    <div className="flex min-h-dvh w-full bg-background text-foreground">
      <AppSidebar
        isDesktopOpen={isLeftDesktopOpen}
        isMobileOpen={isLeftMobileOpen}
        onCloseMobile={() => setIsLeftMobileOpen(false)}
        currentUser={currentUser}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader
          onToggleLeft={toggleLeft}
          onToggleRight={toggleRight}
          isRightOpen={isRightDesktopOpen}
          userRole={currentUser?.role}
          notificationsMenu={notificationsMenu}
          logoutAction={logoutAction}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7">
          <RoleGuard userRole={currentUser?.role}>{children}</RoleGuard>
        </main>
      </div>

      <RightActivityPanel
        isDesktopOpen={isRightDesktopOpen}
        isMobileOpen={isRightMobileOpen}
        onCloseMobile={() => setIsRightMobileOpen(false)}
      >
        {rightPanel}
      </RightActivityPanel>
    </div>
  );
}
