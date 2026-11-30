export interface WorkspaceNotification {
  id: string;
  kind: "order" | "stock" | "user" | "system";
  title: string;
  href: string;
  timestamp: string;
  unread: boolean;
}

export interface WorkspaceActivity {
  id: string;
  kind: "create" | "update" | "delete" | "alert";
  title: string;
  href: string;
  timestamp: string;
}

export interface WorkspaceContact {
  id: string;
  name: string;
  email: string;
  role: string;
  online: boolean;
}

export interface WorkspaceFeed {
  notifications: WorkspaceNotification[];
  activities: WorkspaceActivity[];
  contacts: WorkspaceContact[];
  unreadCount: number;
}

export interface WorkspaceSettings {
  displayName: string;
  workspaceName: string;
  gstRatePercent: number;
  defaultWarehouse: string;
  orderAlerts: boolean;
  weeklyDigest: boolean;
}
