"use client";

import {
  AlertTriangle,
  CheckCheck,
  Package,
  ShoppingBag,
  UserPlus,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
} from "../hooks/useWorkspaceFeed";
import type { WorkspaceNotification } from "../types";

const NOTIFICATION_ICON = {
  order: ShoppingBag,
  stock: Package,
  user: UserPlus,
  system: AlertTriangle,
} as const;

interface NotificationsSectionProps {
  notifications: WorkspaceNotification[];
  unreadCount: number;
  onItemSelect?: () => void;
}

/** Shared notification list used in both the header popover and the activity panel. */
export function NotificationsSection({
  notifications,
  unreadCount,
  onItemSelect,
}: NotificationsSectionProps) {
  const router = useRouter();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold text-sm">Notifications</h2>
          {unreadCount > 0 && (
            <span className="rounded-full bg-byewind-blue px-1.5 py-0.5 font-medium text-[10px] text-neutral-900 tabular-nums">
              {unreadCount}
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            disabled={markAllRead.isPending}
            onClick={() => markAllRead.mutate()}
            className="inline-flex items-center gap-1 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
          >
            <CheckCheck className="size-3" />
            <span>Mark read</span>
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <p className="py-4 text-center text-muted-foreground text-xs">
          You&apos;re all caught up.
        </p>
      ) : (
        <div className="space-y-1.5">
          {notifications.map((item) => {
            const Icon = NOTIFICATION_ICON[item.kind];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.unread) markRead.mutate(item.id);
                  onItemSelect?.();
                  router.push(item.href);
                }}
                className={cn(
                  "flex w-full items-start gap-2.5 rounded-lg p-1.5 text-left transition-colors hover:bg-foreground/5",
                  item.unread && "bg-surface-card",
                )}
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded-sm bg-byewind-blue text-neutral-900">
                  <Icon className="size-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-xs leading-5">{item.title}</p>
                    {item.unread && (
                      <span className="size-1.5 shrink-0 rounded-full bg-sky-500" />
                    )}
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {item.timestamp}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
