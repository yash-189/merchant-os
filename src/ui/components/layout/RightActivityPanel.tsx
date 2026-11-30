"use client";

import { Bug, FileEdit, Radio, Rocket, Trash2, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";

interface RightActivityPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const NOTIFICATIONS = [
  {
    id: "n1",
    icon: Bug,
    title: "You have a bug that needs...",
    timestamp: "Just now",
    tone: "bg-byewind-blue text-neutral-900",
  },
  {
    id: "n2",
    icon: UserPlus,
    title: "New user registered",
    timestamp: "59 minutes ago",
    tone: "bg-byewind-purple text-neutral-900",
  },
  {
    id: "n3",
    icon: Bug,
    title: "You have a bug that needs...",
    timestamp: "12 hours ago",
    tone: "bg-byewind-blue text-neutral-900",
  },
  {
    id: "n4",
    icon: Radio,
    title: "Andi Lane subscribed to you",
    timestamp: "Today, 11:59 AM",
    tone: "bg-byewind-purple text-neutral-900",
  },
] as const;

const ACTIVITIES = [
  {
    id: "a1",
    icon: Bug,
    title: "You have a bug that needs...",
    timestamp: "Just now",
    initials: "YO",
    badgeTone: "bg-rose-100 text-rose-700",
  },
  {
    id: "a2",
    icon: Rocket,
    title: "Released a new version",
    timestamp: "59 minutes ago",
    initials: "RL",
    badgeTone: "bg-emerald-100 text-emerald-700",
  },
  {
    id: "a3",
    icon: Bug,
    title: "Submitted a bug",
    timestamp: "12 hours ago",
    initials: "SB",
    badgeTone: "bg-amber-100 text-amber-700",
  },
  {
    id: "a4",
    icon: FileEdit,
    title: "Modified a data in Page X",
    timestamp: "Today, 11:59 AM",
    initials: "MD",
    badgeTone: "bg-sky-100 text-sky-700",
  },
  {
    id: "a5",
    icon: Trash2,
    title: "Deleted a page in Project X",
    timestamp: "Feb 2, 2026",
    initials: "DP",
    badgeTone: "bg-slate-100 text-slate-700",
  },
] as const;

const CONTACTS = [
  { id: "c1", name: "Natali Craig", initials: "NC", online: true },
  { id: "c2", name: "Drew Cano", initials: "DC", online: false },
  { id: "c3", name: "Orlando Diggs", initials: "OD", online: true },
  { id: "c4", name: "Andi Lane", initials: "AL", online: true },
  { id: "c5", name: "Kate Morrison", initials: "KM", online: false },
  { id: "c6", name: "Koray Okumus", initials: "KO", online: true },
] as const;

export function RightActivityPanel({
  isOpen,
  onClose,
}: RightActivityPanelProps) {
  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close activity panel"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/25 backdrop-blur-xs xl:hidden"
        />
      )}

      <aside
        aria-label="Notifications and Activity"
        className={cn(
          "fixed top-0 right-0 z-50 flex h-dvh w-72 shrink-0 flex-col border-l bg-background transition-transform duration-200 ease-out xl:static xl:translate-x-0",
          isOpen ? "translate-x-0" : "translate-x-full xl:hidden",
        )}
      >
        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          <section className="space-y-3">
            <h2 className="font-semibold text-sm">Notifications</h2>
            <div className="space-y-2.5">
              {NOTIFICATIONS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.id} className="flex items-start gap-2.5">
                    <span
                      className={cn(
                        "flex size-6 shrink-0 items-center justify-center rounded-lg",
                        item.tone,
                      )}
                    >
                      <Icon className="size-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm leading-5">{item.title}</p>
                      <p className="text-muted-foreground text-xs">
                        {item.timestamp}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-semibold text-sm">Activities</h2>
            <div className="space-y-3">
              {ACTIVITIES.map((activity, index) => {
                const Icon = activity.icon;
                const isLast = index === ACTIVITIES.length - 1;
                return (
                  <div
                    key={activity.id}
                    className="relative flex items-start gap-2.5"
                  >
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className="absolute top-7 left-3 h-5 w-px bg-border"
                      />
                    )}
                    <span
                      className={cn(
                        "flex size-6 shrink-0 items-center justify-center rounded-full font-medium text-[10px]",
                        activity.badgeTone,
                      )}
                    >
                      <Icon className="size-3" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm leading-5">
                        {activity.title}
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {activity.timestamp}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-semibold text-sm">Contacts</h2>
            <div className="space-y-2">
              {CONTACTS.map((contact) => (
                <div
                  key={contact.id}
                  className="flex items-center justify-between rounded-lg px-1.5 py-1 transition-colors hover:bg-secondary"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-byewind-purple font-medium text-[10px] text-neutral-900">
                      {contact.initials}
                    </span>
                    <span className="text-sm">{contact.name}</span>
                  </div>
                  <span
                    className={cn(
                      "size-2 rounded-full",
                      contact.online
                        ? "bg-emerald-500"
                        : "bg-muted-foreground/30",
                    )}
                    title={contact.online ? "Online" : "Offline"}
                  />
                </div>
              ))}
            </div>
          </section>
        </div>
      </aside>
    </>
  );
}
