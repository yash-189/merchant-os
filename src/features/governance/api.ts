import { Endpoints, type Http } from "@/lib/http";
import type { AuditEntry, GovernanceListParams, TeamMember } from "./types";

export function listTeamMembers(http: Http, params: GovernanceListParams) {
  return http.getPage<TeamMember>(Endpoints.governance.team, { params });
}

export function inviteTeamMember(
  http: Http,
  input: { name: string; email: string; role: string; department: string },
) {
  return http.post<TeamMember>(Endpoints.governance.team, input);
}

export function updateTeamMemberRole(http: Http, id: string, role: string) {
  return http.patch<TeamMember>(Endpoints.governance.teamOne(id), { role });
}

export function removeTeamMember(http: Http, id: string) {
  return http.delete(Endpoints.governance.teamOne(id));
}

export function listAuditLogs(http: Http, params: GovernanceListParams) {
  return http.getPage<AuditEntry>(Endpoints.governance.auditLog, { params });
}
