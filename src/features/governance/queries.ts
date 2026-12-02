import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import type { Http } from "@/lib/http";
import { listAuditLogs, listTeamMembers } from "./api";
import type { GovernanceListParams } from "./types";

export const governanceKeys = {
  all: ["governance"] as const,
  team: (params: GovernanceListParams) =>
    [...governanceKeys.all, "team", params] as const,
  auditLog: (params: GovernanceListParams) =>
    [...governanceKeys.all, "audit-log", params] as const,
};

export const governanceQueries = {
  team: (http: Http, params: GovernanceListParams) =>
    queryOptions({
      queryKey: governanceKeys.team(params),
      queryFn: () => listTeamMembers(http, params),
      placeholderData: keepPreviousData,
    }),
  auditLog: (http: Http, params: GovernanceListParams) =>
    queryOptions({
      queryKey: governanceKeys.auditLog(params),
      queryFn: () => listAuditLogs(http, params),
      placeholderData: keepPreviousData,
    }),
};
