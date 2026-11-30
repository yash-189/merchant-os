"use client";

import {
  AlertTriangle,
  CheckCheck,
  FileEdit,
  Package,
  PlusCircle,
  ShoppingBag,
  Trash2,
  UserPlus,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { UserAvatar } from "@/ui/components/avatar/UserAvatar";
import { Button } from "@/ui/primitives/button";
import { Input } from "@/ui/primitives/input";
import { Skeleton } from "@/ui/primitives/skeleton";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useWorkspaceFeed,
} from "../hooks/useWorkspaceFeed";

const NOTIFICATION_ICON = {
  order: ShoppingBag,
  stock: Package,
  user: UserPlus,
  system: AlertTriangle,
} as const;

const ACTIVITY_ICON = {
  create: {
    icon: PlusCircle,
    tone: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300",
  },
  update: {
    icon: FileEdit,
    tone: "bg-sky-100 text-sky-700 dark:bg-sky-950/80 dark:text-sky-300",
  },
  delete: {
    icon: Trash2,
    tone: "bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300",
  },
  alert: {
    icon: AlertTriangle,
    tone: "bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300",
  },
} as const;

export function LiveActivityPanel() {
  const router = useRouter();
  const { data, isPending } = useWorkspaceFeed();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const [activeContactId, setActiveContactId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");

  if (isPending || !data) {
    return (
      <div className="space-y-5 p-5">
        <Skeleton className="h-32 w-full rounded-lg" />
        <Skeleton className="h-36 w-full rounded-lg" />
        <Skeleton className="h-28 w-full rounded-lg" />
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-6 overflow-y-auto p-5">
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="font-semibold text-sm">Notifications</h2>
            {data.unreadCount > 0 && (
              <span className="rounded-full bg-byewind-blue px-1.5 py-0.5 font-medium text-[10px] text-neutral-900 tabular-nums">
                {data.unreadCount}
              </span>
            )}
          </div>
          {data.unreadCount > 0 && (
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

        <div className="space-y-1.5">
          {data.notifications.map((item) => {
            const Icon = NOTIFICATION_ICON[item.kind];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.unread) markRead.mutate(item.id);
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
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold text-sm">Activities</h2>
        <div className="space-y-3">
          {data.activities.map((activity, index) => {
            const style = ACTIVITY_ICON[activity.kind];
            const Icon = style.icon;
            const isLast = index === data.activities.length - 1;
            return (
              <button
                key={activity.id}
                type="button"
                onClick={() => router.push(activity.href)}
                className="relative flex w-full items-start gap-2.5 rounded-lg px-1 text-left transition-colors hover:bg-foreground/5"
              >
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className="absolute top-7 left-4 h-5 w-px bg-border"
                  />
                )}
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full",
                    style.tone,
                  )}
                >
                  <Icon className="size-3" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs leading-5">{activity.title}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {activity.timestamp}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold text-sm">Team Contacts</h2>
        <div className="space-y-1.5">
          {data.contacts.map((contact) => {
            const isOpen = activeContactId === contact.id;
            return (
              <div key={contact.id} className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => setActiveContactId(isOpen ? null : contact.id)}
                  className="flex w-full items-center justify-between rounded-lg px-1.5 py-1 text-left transition-colors hover:bg-secondary"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <UserAvatar name={contact.name} seed={contact.email} />
                    <div className="min-w-0">
                      <p className="truncate text-xs">{contact.name}</p>
                      <p className="truncate text-[10px] text-muted-foreground">
                        {contact.role}
                      </p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "size-2 shrink-0 rounded-full",
                      contact.online
                        ? "bg-emerald-500"
                        : "bg-muted-foreground/30",
                    )}
                    title={contact.online ? "Online" : "Invited"}
                  />
                </button>

                {isOpen && (
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      if (!noteText.trim()) return;
                      toast.success(`Ping sent to ${contact.name}.`);
                      setNoteText("");
                      setActiveContactId(null);
                    }}
                    className="flex items-center gap-1.5 px-1.5 pb-1"
                  >
                    <Input
                      value={noteText}
                      onChange={(event) => setNoteText(event.target.value)}
                      placeholder={`Message ${contact.name.split(" ")[0]}...`}
                      className="h-7 rounded-sm text-xs"
                    />
                    <Button type="submit" size="sm">
                      Send
                    </Button>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
