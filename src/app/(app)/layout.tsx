import { logout } from "@/features/auth";
import { LiveActivityPanel, NotificationsPopover } from "@/features/workspace";
import { requireSession } from "@/lib/session";
import { AppShell } from "@/ui/components/layout/AppShell";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  await requireSession();

  return (
    <AppShell
      rightPanel={<LiveActivityPanel />}
      notificationsMenu={<NotificationsPopover />}
      logoutAction={logout}
    >
      {children}
    </AppShell>
  );
}
