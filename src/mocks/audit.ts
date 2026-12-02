import { db } from "./db";

interface RecordEventInput {
  actor: string;
  action: string;
  resource: string;
  href: string;
  activityKind: "create" | "update" | "delete" | "alert";
  notificationKind?: "order" | "stock" | "user" | "system";
  severity?: "info" | "warning" | "critical";
}

export function recordWorkspaceEvent({
  actor,
  action,
  resource,
  href,
  activityKind,
  notificationKind = "system",
  severity = "info",
}: RecordEventInput) {
  const id = crypto.randomUUID().slice(0, 8);
  const now = new Date().toISOString();

  db.auditLogs.unshift({
    id: `aud_${id}`,
    actor,
    action,
    resource,
    href,
    ipAddress: "127.0.0.1",
    timestamp: now,
    severity,
  });

  db.activities.unshift({
    id: `act_${id}`,
    kind: activityKind,
    title: `${action} (${resource})`,
    href,
    timestamp: "Just now",
  });

  db.notifications.unshift({
    id: `ntf_${id}`,
    kind: notificationKind,
    title: `${action}: ${resource}`,
    href,
    timestamp: "Just now",
    unread: true,
  });

  if (db.activities.length > 15) db.activities.length = 15;
  if (db.notifications.length > 15) db.notifications.length = 15;
}
