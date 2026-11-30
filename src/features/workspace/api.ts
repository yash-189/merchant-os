import { Endpoints, type Http } from "@/lib/http";
import type { WorkspaceFeed } from "./types";

export function getWorkspaceFeed(http: Http) {
  return http.get<WorkspaceFeed>(Endpoints.workspace.feed);
}

export function markNotificationRead(http: Http, id: string) {
  return http.patch<{ ok: boolean }>(Endpoints.workspace.readNotification(id));
}

export function markAllNotificationsRead(http: Http) {
  return http.post<{ ok: boolean }>(Endpoints.workspace.readAllNotifications);
}
