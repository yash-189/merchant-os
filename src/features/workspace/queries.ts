import { queryOptions } from "@tanstack/react-query";
import type { Http } from "@/lib/http";
import { getWorkspaceFeed, getWorkspaceSettings } from "./api";

export const workspaceKeys = {
  all: ["workspace"] as const,
  feed: () => [...workspaceKeys.all, "feed"] as const,
  settings: () => [...workspaceKeys.all, "settings"] as const,
};

export const workspaceQueries = {
  feed: (http: Http) =>
    queryOptions({
      queryKey: workspaceKeys.feed(),
      queryFn: () => getWorkspaceFeed(http),
      refetchInterval: 15_000,
    }),
  settings: (http: Http) =>
    queryOptions({
      queryKey: workspaceKeys.settings(),
      queryFn: () => getWorkspaceSettings(http),
    }),
};
