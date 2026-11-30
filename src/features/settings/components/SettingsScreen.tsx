"use client";

import { useTheme } from "next-themes";
import { useState } from "react";
import { toast } from "@/lib/toast";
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

const THEME_OPTIONS = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

export function SettingsScreen() {
  const { theme = "system", setTheme } = useTheme();
  const [displayName, setDisplayName] = useState("MerchantOS Admin");
  const [workspaceName, setWorkspaceName] = useState("MerchantOS Store");
  const [orderAlerts, setOrderAlerts] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(true);

  const handleSaveProfile = (event: React.FormEvent) => {
    event.preventDefault();
    toast.success("Workspace settings saved.");
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-semibold text-sm tracking-tight">Settings</h1>
        <p className="text-muted-foreground text-xs">
          Manage workspace profile, theme appearance, and notification
          preferences.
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

              <div className="pt-2">
                <Button type="submit" size="sm">
                  Save changes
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
                    setOrderAlerts(event.target.checked);
                    toast.success("Notification preference updated.");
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
                    setWeeklyDigest(event.target.checked);
                    toast.success("Notification preference updated.");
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
