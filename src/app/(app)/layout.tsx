import { logout } from "@/features/auth";
import { requireSession } from "@/lib/session";
import { AppShell } from "@/ui/components/layout/AppShell";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  await requireSession();

  return <AppShell logoutAction={logout}>{children}</AppShell>;
}
