import { http } from "msw";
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
