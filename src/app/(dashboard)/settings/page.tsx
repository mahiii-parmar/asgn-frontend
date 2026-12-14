"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { Badge } from "@/components/shared/badge";
import { BillingTab } from "@/components/settings/billing-tab";
import { NotificationsTab } from "@/components/settings/notifications-tab";
import { OrganizationTab } from "@/components/settings/organization-tab";
import { ProfileTab } from "@/components/settings/profile-tab";
import { TeamTab } from "@/components/settings/team-tab";

/** Not built yet — shown honestly rather than as "connected". */
const integrations = [
  { name: "Slack", icon: "💬" },
  { name: "Google Calendar", icon: "📅" },
  { name: "Outlook", icon: "📧" },
  { name: "Zapier", icon: "⚡" },
];

const card = "rounded-2xl border border-slate-100 bg-white p-6 dark:border-slate-700 dark:bg-slate-800";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Settings" }]} />
      <h1 className="text-2xl font-bold">Settings</h1>

      <Tabs defaultValue="profile" className="max-w-4xl">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="organization">Organization</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-6">
          <ProfileTab />
        </TabsContent>
        <TabsContent value="organization" className="mt-6">
          <OrganizationTab />
        </TabsContent>
        <TabsContent value="team" className="mt-6">
          <TeamTab />
        </TabsContent>
        <TabsContent value="notifications" className="mt-6">
          <NotificationsTab />
        </TabsContent>

        <TabsContent value="integrations" className="mt-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {integrations.map((int) => (
              <div key={int.name} className={`${card} flex items-center justify-between p-5`}>
                <div className="flex items-center gap-3">
                  <span className="text-2xl" aria-hidden="true">{int.icon}</span>
                  <div>
                    <p className="font-medium">{int.name}</p>
                    <Badge>Coming soon</Badge>
                  </div>
                </div>
                <Button variant="outline" size="sm" disabled>
                  Connect
                </Button>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="billing" className="mt-6">
          <BillingTab />
        </TabsContent>

        <TabsContent value="security" className="mt-6 space-y-4">
          <div className={card}>
            <h3 className="font-semibold mb-2">Two-Factor Authentication</h3>
            <p className="text-sm text-muted-foreground mb-4">
              An extra sign-in step for your account. Not available yet.
            </p>
            <Button disabled>Enable 2FA</Button>
          </div>
          <div className={card}>
            <h3 className="font-semibold mb-2">Active Sessions</h3>
            <p className="text-sm text-muted-foreground">
              Session management isn&apos;t available yet. Changing your password (Profile tab) signs out every
              other device.
            </p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
