import { Endpoints, type Http } from "@/lib/http";
import type {
  AuditEntry,
  GovernanceListParams,
  MemberStatus,
  TeamMember,
} from "./types";

export function listTeamMembers(http: Http, params: GovernanceListParams) {
  return http.getPage<TeamMember>(Endpoints.governance.team, { params });
}

export function inviteTeamMember(
  http: Http,
  input: { name: string; email: string; role: string; department: string },
) {
  return http.post<TeamMember>(Endpoints.governance.team, input);
}

export function updateTeamMember(
  http: Http,
  id: string,
  input: { role?: string; status?: MemberStatus; department?: string },
) {
  return http.patch<TeamMember>(Endpoints.governance.teamOne(id), input);
}

export function removeTeamMember(http: Http, id: string) {
  return http.delete(Endpoints.governance.teamOne(id));
}

export function listAuditLogs(http: Http, params: GovernanceListParams) {
  return http.getPage<AuditEntry>(Endpoints.governance.auditLog, { params });
}
