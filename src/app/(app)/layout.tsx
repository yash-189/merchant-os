import { logout } from "@/features/auth";
import { LiveActivityPanel } from "@/features/workspace";
import { requireSession } from "@/lib/session";
import { AppShell } from "@/ui/components/layout/AppShell";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  await requireSession();

  return (
    <AppShell rightPanel={<LiveActivityPanel />} logoutAction={logout}>
      {children}
    </AppShell>
  );
}
