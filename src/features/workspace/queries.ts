import { queryOptions } from "@tanstack/react-query";
import type { Http } from "@/lib/http";
import { getWorkspaceFeed } from "./api";

export const workspaceKeys = {
  all: ["workspace"] as const,
  feed: () => [...workspaceKeys.all, "feed"] as const,
};

export const workspaceQueries = {
  feed: (http: Http) =>
    queryOptions({
      queryKey: workspaceKeys.feed(),
      queryFn: () => getWorkspaceFeed(http),
      refetchInterval: 15_000,
    }),
};
