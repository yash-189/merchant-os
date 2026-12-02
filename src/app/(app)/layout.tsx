import { logout } from "@/features/auth";
import { LiveActivityPanel, NotificationsPopover } from "@/features/workspace";
import { getCurrentUser, requireSession } from "@/lib/session";
import { AppShell } from "@/ui/components/layout/AppShell";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  await requireSession();
  const currentUser = await getCurrentUser();

  return (
    <AppShell
      rightPanel={<LiveActivityPanel />}
      notificationsMenu={<NotificationsPopover />}
      initialUser={currentUser}
      logoutAction={logout}
    >
      {children}
    </AppShell>
  );
}
