"use client";

import { useTheme } from "next-themes";
import { useState } from "react";
import {
  useUpdateWorkspaceSettings,
  useWorkspaceSettings,
  type WorkspaceSettings,
} from "@/features/workspace";
import { toast } from "@/lib/toast";
import { WAREHOUSES } from "@/shared/constants/commerce";
import { Button } from "@/ui/primitives/button";
import { Card, CardContent } from "@/ui/primitives/card";
import { Input } from "@/ui/primitives/input";
import { Label } from "@/ui/primitives/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/primitives/select";
import { Skeleton } from "@/ui/primitives/skeleton";

const THEME_OPTIONS = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

const WAREHOUSE_ITEMS = WAREHOUSES.map((w) => ({ value: w, label: w }));

export function SettingsScreen() {
  const { data, isPending } = useWorkspaceSettings();

  if (isPending || !data) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-80 w-full rounded-2xl" />
      </div>
    );
  }

  return <SettingsForm initial={data} />;
}

function SettingsForm({ initial }: { initial: WorkspaceSettings }) {
  const { theme = "system", setTheme } = useTheme();
  const update = useUpdateWorkspaceSettings();

  const [displayName, setDisplayName] = useState(initial.displayName);
  const [workspaceName, setWorkspaceName] = useState(initial.workspaceName);
  const [gstRatePercent, setGstRatePercent] = useState(
    String(initial.gstRatePercent),
  );
  const [defaultWarehouse, setDefaultWarehouse] = useState(
    initial.defaultWarehouse,
  );
  const [orderAlerts, setOrderAlerts] = useState(initial.orderAlerts);
  const [weeklyDigest, setWeeklyDigest] = useState(initial.weeklyDigest);

  const handleSaveProfile = (event: React.FormEvent) => {
    event.preventDefault();
    update.mutate({
      displayName,
      workspaceName,
      gstRatePercent: Number(gstRatePercent) || 0,
      defaultWarehouse,
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-semibold text-sm tracking-tight">Settings</h1>
        <p className="text-muted-foreground text-xs">
          Manage workspace profile, default operations config, theme appearance,
          and notification preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
              <h2 className="font-semibold text-sm">Workspace Profile</h2>

              <div className="flex flex-col gap-2">
                <Label htmlFor="settings-name">Display Name</Label>
                <Input
                  id="settings-name"
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="settings-workspace">Store Name</Label>
                <Input
                  id="settings-workspace"
                  value={workspaceName}
                  onChange={(event) => setWorkspaceName(event.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="settings-warehouse">Default Warehouse</Label>
                  <Select
                    items={WAREHOUSE_ITEMS}
                    value={defaultWarehouse}
                    onValueChange={(value) =>
                      value && setDefaultWarehouse(value)
                    }
                  >
                    <SelectTrigger id="settings-warehouse" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {WAREHOUSE_ITEMS.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="settings-gst">GST Rate (%)</Label>
                  <Input
                    id="settings-gst"
                    type="number"
                    min="0"
                    max="28"
                    value={gstRatePercent}
                    onChange={(event) => setGstRatePercent(event.target.value)}
                  />
                </div>
              </div>

              <div className="pt-2">
                <Button type="submit" disabled={update.isPending}>
                  {update.isPending ? "Saving..." : "Save changes"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <CardContent className="flex flex-col gap-4 p-6">
              <h2 className="font-semibold text-sm">Appearance</h2>
              <div className="flex flex-col gap-2">
                <Label htmlFor="settings-theme">Color Theme</Label>
                <Select
                  items={THEME_OPTIONS}
                  value={theme}
                  onValueChange={(value) => {
                    if (!value) return;
                    setTheme(value);
                    toast.success(`Theme updated to ${value}.`);
                  }}
                >
                  <SelectTrigger id="settings-theme" className="w-full sm:w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {THEME_OPTIONS.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col gap-4 p-6">
              <h2 className="font-semibold text-sm">Notifications</h2>

              <label className="flex cursor-pointer items-center justify-between gap-4 text-sm">
                <span>Real-time order alerts</span>
                <input
                  type="checkbox"
                  checked={orderAlerts}
                  onChange={(event) => {
                    const next = event.target.checked;
                    setOrderAlerts(next);
                    update.mutate({ orderAlerts: next });
                  }}
                  className="size-4 accent-primary"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-4 text-sm">
                <span>Weekly revenue summary email</span>
                <input
                  type="checkbox"
                  checked={weeklyDigest}
                  onChange={(event) => {
                    const next = event.target.checked;
                    setWeeklyDigest(next);
                    update.mutate({ weeklyDigest: next });
                  }}
                  className="size-4 accent-primary"
                />
              </label>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
