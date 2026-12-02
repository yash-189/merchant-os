"use client";

import { CheckCircle2, Trash2 } from "lucide-react";
import { useState } from "react";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { UserAvatar } from "@/ui/components/avatar/UserAvatar";
import { ConfirmDialog } from "@/ui/components/feedback/ConfirmDialog";
import { type DataColumn, DataTable } from "@/ui/components/table/DataTable";
import { DataToolbar } from "@/ui/components/table/DataToolbar";
import { DotStatus } from "@/ui/components/table/DotStatus";
import { StatusFilterSelect } from "@/ui/components/table/StatusFilterSelect";
import { Button } from "@/ui/primitives/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/ui/primitives/dialog";
import { Input } from "@/ui/primitives/input";
import { Label } from "@/ui/primitives/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/primitives/select";
import {
  useActivateTeamMember,
  useInviteTeamMember,
  useRemoveTeamMember,
  useTeamMembers,
  useUpdateTeamMemberRole,
} from "../hooks/useGovernance";
import type { TeamMember } from "../types";

const ROLES = [
  { value: "Owner", label: "Owner" },
  { value: "Operations Admin", label: "Operations Admin" },
  { value: "Catalog Manager", label: "Catalog Manager" },
  { value: "Finance Analyst", label: "Finance Analyst" },
];

const TEAM_FILTER_ITEMS = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "invited", label: "Invited" },
];

export function TeamScreen() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [removing, setRemoving] = useState<TeamMember | null>(null);
  const debouncedSearch = useDebouncedValue(search, 250);
  const updateRole = useUpdateTeamMemberRole();
  const activateMember = useActivateTeamMember();
  const removeMember = useRemoveTeamMember();

  const { data, isPending, isError, refetch } = useTeamMembers({
    page,
    search: debouncedSearch.trim() || undefined,
    status: statusFilter,
  });

  const columns: DataColumn<TeamMember>[] = [
    {
      id: "member",
      header: "Member",
      cell: (member) => (
        <div className="flex items-center gap-2.5">
          <UserAvatar name={member.name} seed={member.email} />
          <div>
            <div>{member.name}</div>
            <div className="text-muted-foreground text-xs">{member.email}</div>
          </div>
        </div>
      ),
    },
    {
      id: "role",
      header: "Role",
      ignoreRowClick: true,
      cell: (member) => (
        <Select
          items={ROLES}
          value={member.role}
          onValueChange={(role) => {
            if (role && role !== member.role) {
              updateRole.mutate({ id: member.id, role });
            }
          }}
        >
          <SelectTrigger
            size="sm"
            className="w-40 border-transparent bg-transparent px-2 shadow-none hover:bg-foreground/5"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ROLES.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
    {
      id: "department",
      header: "Department",
      hiddenOnMobile: "sm",
      cell: (member) => member.department,
    },
    {
      id: "lastActive",
      header: "Last Active",
      hiddenOnMobile: "md",
      cellClassName: "text-muted-foreground",
      cell: (member) => member.lastActive,
    },
    {
      id: "status",
      header: "Status",
      cell: (member) =>
        member.status === "active" ? (
          <DotStatus label="Active" tone="green" />
        ) : (
          <DotStatus label="Invited" tone="blue" />
        ),
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      align: "right",
      cell: (member) => (
        <div className="flex justify-end gap-1">
          {member.status === "invited" && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={activateMember.isPending}
              onClick={() => activateMember.mutate(member.id)}
            >
              <CheckCircle2 className="size-3.5" />
              <span>Activate</span>
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Remove ${member.name}`}
            onClick={() => setRemoving(member)}
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-semibold text-sm tracking-tight">Team & Roles</h1>

      <div className="flex flex-col gap-3">
        <DataToolbar
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search member or role..."
          onAdd={() => setInviteOpen(true)}
          addLabel="Invite member"
          filterSlot={
            <StatusFilterSelect
              items={TEAM_FILTER_ITEMS}
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setPage(1);
              }}
            />
          }
        />

        <DataTable
          columns={columns}
          rows={data?.items ?? []}
          getRowKey={(member) => member.id}
          isPending={isPending}
          isError={isError}
          onRetry={() => refetch()}
          errorTitle="Couldn't load team members"
          emptyTitle="No team members match your filters"
          pagination={
            data
              ? {
                  page: data.page,
                  totalPages: data.totalPages,
                  totalCount: data.totalCount,
                  itemLabel: { one: "member", other: "members" },
                  onPageChange: setPage,
                }
              : undefined
          }
        />
      </div>

      <InviteMemberDialog open={inviteOpen} onOpenChange={setInviteOpen} />
      <ConfirmDialog
        open={Boolean(removing)}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={`Remove ${removing?.name ?? ""}?`}
        description="Revokes workspace access for this team member."
        isPending={removeMember.isPending}
        onConfirm={() => {
          if (!removing) return;
          removeMember.mutate(removing.id, {
            onSuccess: () => setRemoving(null),
          });
        }}
      />
    </div>
  );
}

function InviteMemberDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const invite = useInviteTeamMember();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Catalog Manager");
  const [department, setDepartment] = useState("Operations");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite team member</DialogTitle>
          <DialogDescription>
            Grant role-based access to MerchantOS.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            invite.mutate(
              { name, email, role, department },
              {
                onSuccess: () => {
                  setName("");
                  setEmail("");
                  onOpenChange(false);
                },
              },
            );
          }}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="tm-name">Full name</Label>
            <Input
              id="tm-name"
              placeholder="Maya Patel"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="tm-email">Work email</Label>
            <Input
              id="tm-email"
              type="email"
              placeholder="maya@merchantos.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="tm-role">Role</Label>
              <Select
                items={ROLES}
                value={role}
                onValueChange={(val) => val && setRole(val)}
              >
                <SelectTrigger id="tm-role" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="tm-dept">Department</Label>
              <Input
                id="tm-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={invite.isPending}>
              {invite.isPending ? "Sending..." : "Send invite"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
