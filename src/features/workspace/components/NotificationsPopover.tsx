"use client";

import { Bell } from "lucide-react";
import { useState } from "react";
import { Button } from "@/ui/primitives/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/ui/primitives/popover";
import { Skeleton } from "@/ui/primitives/skeleton";
import { useWorkspaceFeed } from "../hooks/useWorkspaceFeed";
import { NotificationsSection } from "./NotificationsSection";

/** Header bell trigger that opens a notifications popover with unread indicator. */
export function NotificationsPopover() {
  const [open, setOpen] = useState(false);
  const { data, isPending } = useWorkspaceFeed();
  const unreadCount = data?.unreadCount ?? 0;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={
              unreadCount > 0
                ? `Notifications (${unreadCount} unread)`
                : "Notifications"
            }
            title="Notifications"
            className="relative"
          />
        }
      >
        <Bell className="size-4" />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-sky-500"
          />
        )}
      </PopoverTrigger>
      <PopoverContent align="end" className="max-h-96 w-80 overflow-y-auto">
        {isPending || !data ? (
          <div className="space-y-2 py-1">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-12 w-full rounded-lg" />
            <Skeleton className="h-12 w-full rounded-lg" />
          </div>
        ) : (
          <NotificationsSection
            notifications={data.notifications}
            unreadCount={data.unreadCount}
            onItemSelect={() => setOpen(false)}
          />
        )}
      </PopoverContent>
    </Popover>
  );
}
