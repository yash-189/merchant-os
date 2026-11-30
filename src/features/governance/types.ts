export type MemberStatus = "active" | "invited";
export type AuditSeverity = "info" | "warning" | "critical";

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  lastActive: string;
  status: MemberStatus;
}

export interface AuditEntry {
  id: string;
  actor: string;
  action: string;
  resource: string;
  href?: string;
  ipAddress: string;
  timestamp: string;
  severity: AuditSeverity;
}

export interface GovernanceListParams {
  page: number;
  search?: string;
  status?: string;
}
