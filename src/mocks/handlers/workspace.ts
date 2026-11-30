import { http } from "msw";
import { recordWorkspaceEvent } from "../audit";
import { currentUser } from "../auth";
import { db } from "../db";
import { fail, ok } from "../respond";

const unauthorized = () => fail(401, "UNAUTHORIZED", "Sign in to continue.");

export function workspaceHandlers(baseUrl: string) {
  return [
    http.get(`${baseUrl}/workspace/feed`, ({ request }) => {
      if (!currentUser(request)) return unauthorized();

      return ok({
        notifications: db.notifications.slice(0, 8),
        activities: db.activities.slice(0, 8),
        contacts: db.teamMembers.slice(0, 6).map((member) => ({
          id: member.id,
          name: member.name,
          email: member.email,
          role: member.role,
          online: member.status === "active",
        })),
        unreadCount: db.notifications.filter((n) => n.unread).length,
      });
    }),

    http.get(`${baseUrl}/workspace/settings`, ({ request }) => {
      if (!currentUser(request)) return unauthorized();
      return ok(db.settings);
    }),

    http.patch(`${baseUrl}/workspace/settings`, async ({ request }) => {
      const actor = currentUser(request);
      if (!actor) return unauthorized();
      const body = (await request.json()) as Partial<typeof db.settings>;
      Object.assign(db.settings, {
        ...(typeof body.displayName === "string" && {
          displayName: body.displayName.trim() || db.settings.displayName,
        }),
        ...(typeof body.workspaceName === "string" && {
          workspaceName: body.workspaceName.trim() || db.settings.workspaceName,
        }),
        ...(typeof body.gstRatePercent === "number" && {
          gstRatePercent: Math.max(0, Math.min(28, body.gstRatePercent)),
        }),
        ...(typeof body.defaultWarehouse === "string" && {
          defaultWarehouse: body.defaultWarehouse,
        }),
        ...(typeof body.orderAlerts === "boolean" && {
          orderAlerts: body.orderAlerts,
        }),
        ...(typeof body.weeklyDigest === "boolean" && {
          weeklyDigest: body.weeklyDigest,
        }),
      });
      recordWorkspaceEvent({
        actor: actor.name,
        action: "Updated workspace settings",
        resource: db.settings.workspaceName,
        href: "/settings",
        activityKind: "update",
      });
      return ok(db.settings);
    }),

    http.get(`${baseUrl}/workspace/settings`, ({ request }) => {
      if (!currentUser(request)) return unauthorized();
      return ok(db.settings);
    }),

    http.patch(`${baseUrl}/workspace/settings`, async ({ request }) => {
      const actor = currentUser(request);
      if (!actor) return unauthorized();
      const body = (await request.json()) as Partial<typeof db.settings>;
      Object.assign(db.settings, {
        ...(typeof body.displayName === "string" && {
          displayName: body.displayName.trim() || db.settings.displayName,
        }),
        ...(typeof body.workspaceName === "string" && {
          workspaceName:
            body.workspaceName.trim() || db.settings.workspaceName,
        }),
        ...(typeof body.gstRatePercent === "number" && {
          gstRatePercent: Math.max(0, Math.min(28, body.gstRatePercent)),
        }),
        ...(typeof body.defaultWarehouse === "string" && {
          defaultWarehouse: body.defaultWarehouse,
        }),
        ...(typeof body.orderAlerts === "boolean" && {
          orderAlerts: body.orderAlerts,
        }),
        ...(typeof body.weeklyDigest === "boolean" && {
          weeklyDigest: body.weeklyDigest,
        }),
      });
      recordWorkspaceEvent({
        actor: actor.name,
        action: "Updated workspace settings",
        resource: db.settings.workspaceName,
        href: "/settings",
        activityKind: "update",
      });
      return ok(db.settings);
    }),

    http.patch(
      `${baseUrl}/workspace/notifications/:id/read`,
      ({ request, params }) => {
        if (!currentUser(request)) return unauthorized();
        const item = db.notifications.find((n) => n.id === params.id);
        if (item) item.unread = false;
        return ok({ ok: true });
      },
    ),

    http.post(`${baseUrl}/workspace/notifications/read-all`, ({ request }) => {
      if (!currentUser(request)) return unauthorized();
      for (const item of db.notifications) {
        item.unread = false;
      }
      return ok({ ok: true });
    }),
  ];
}
