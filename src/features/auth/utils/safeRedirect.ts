import { Routes } from "@/lib/routes";

export function safeRedirectPath(target?: string | null): string {
  if (!target) return Routes.dashboard;
  const trimmed = target.trim();
  if (!trimmed.startsWith("/")) return Routes.dashboard;
  if (trimmed.startsWith("//") || trimmed.includes("\\")) {
    return Routes.dashboard;
  }
  if (trimmed === Routes.login || trimmed.startsWith(`${Routes.login}?`)) {
    return Routes.dashboard;
  }
  return trimmed;
}
