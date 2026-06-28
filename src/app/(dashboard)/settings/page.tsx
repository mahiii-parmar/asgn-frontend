"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar } from "@/components/shared/avatar";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { currentUser } from "@/lib/mock-data";
import { Badge } from "@/components/shared/badge";

const integrations = [
  { name: "Slack", status: "connected", icon: "💬" },
  { name: "Google Calendar", status: "connected", icon: "📅" },
  { name: "Outlook", status: "disconnected", icon: "📧" },
  { name: "Zapier", status: "disconnected", icon: "⚡" },
];

const notificationPrefs = [
  { label: "Task assigned to me", push: true, email: true, inApp: true },
  { label: "Task completed", push: false, email: true, inApp: true },
  { label: "Comment mentions", push: true, email: true, inApp: true },
  { label: "Due date reminders", push: true, email: true, inApp: false },
];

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

        <TabsContent value="profile" className="mt-6 space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-4 mb-6">
              <Avatar name={currentUser.name} size="xl" />
              <Button variant="outline" size="sm">Upload Photo</Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Full Name" defaultValue={currentUser.name} />
              <Input label="Email" type="email" defaultValue={currentUser.email} />
              <Input label="Timezone" defaultValue="Asia/Kolkata (IST)" />
              <div>
                <label className="text-sm font-medium">Language</label>
                <select className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900">
                  <option>English</option>
                  <option>Hindi</option>
                  <option>Gujarati</option>
                </select>
              </div>
            </div>
            <Button className="mt-6">Save Changes</Button>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
            <h3 className="font-semibold mb-4">Change Password</h3>
            <div className="space-y-4 max-w-md">
              <Input label="Current Password" type="password" />
              <Input label="New Password" type="password" />
              <Input label="Confirm Password" type="password" />
              <Button>Update Password</Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="organization" className="mt-6">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 dark:border-slate-700 dark:bg-slate-800 space-y-4">
            <Input label="Organization Name" defaultValue="Paygence Advisors" />
            <Input label="Timezone" defaultValue="Asia/Kolkata" />
            <Button>Save</Button>
          </div>
        </TabsContent>

        <TabsContent value="team" className="mt-6">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold">Team Members</h3>
              <Button size="sm">Invite Member</Button>
            </div>
            <p className="text-sm text-muted-foreground">Manage roles and deactivate users from here.</p>
          </div>
        </TabsContent>

        <TabsContent value="notifications" className="mt-6">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b dark:border-slate-700">
                  <th className="text-left py-2">Event</th>
                  <th className="text-center py-2">Push</th>
                  <th className="text-center py-2">Email</th>
                  <th className="text-center py-2">In-app</th>
                </tr>
              </thead>
              <tbody>
                {notificationPrefs.map((pref) => (
                  <tr key={pref.label} className="border-b border-slate-50 dark:border-slate-800">
                    <td className="py-3">{pref.label}</td>
                    <td className="text-center"><Checkbox defaultChecked={pref.push} /></td>
                    <td className="text-center"><Checkbox defaultChecked={pref.email} /></td>
                    <td className="text-center"><Checkbox defaultChecked={pref.inApp} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="integrations" className="mt-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {integrations.map((int) => (
              <div key={int.name} className="rounded-2xl border border-slate-100 bg-white p-5 dark:border-slate-700 dark:bg-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{int.icon}</span>
                  <div>
                    <p className="font-medium">{int.name}</p>
                    <Badge className={int.status === "connected" ? "bg-emerald-100 text-emerald-700" : ""}>
                      {int.status}
                    </Badge>
                  </div>
                </div>
                <Button variant={int.status === "connected" ? "outline" : "default"} size="sm">
                  {int.status === "connected" ? "Disconnect" : "Connect"}
                </Button>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="billing" className="mt-6 space-y-4">
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-6 dark:border-indigo-800 dark:bg-indigo-900/20">
            <p className="text-sm text-indigo-600 dark:text-indigo-400 font-medium">Current Plan</p>
            <p className="text-2xl font-bold mt-1">Professional</p>
            <p className="text-sm text-muted-foreground mt-1">₹599/user/month · 5 users</p>
            <Button className="mt-4">Upgrade Plan</Button>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
            <h3 className="font-semibold mb-4">Invoice History</h3>
            {["Jun 2026", "May 2026", "Apr 2026"].map((inv) => (
              <div key={inv} className="flex justify-between py-3 border-b border-slate-50 dark:border-slate-800 last:border-0">
                <span className="text-sm">{inv}</span>
                <span className="text-sm font-medium">₹2,995</span>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="security" className="mt-6 space-y-4">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
            <h3 className="font-semibold mb-2">Two-Factor Authentication</h3>
            <p className="text-sm text-muted-foreground mb-4">Add an extra layer of security to your account.</p>
            <Button>Enable 2FA</Button>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
            <h3 className="font-semibold mb-4">Active Sessions</h3>
            <div className="text-sm space-y-2">
              <div className="flex justify-between py-2">
                <span>Chrome · Windows · Ahmedabad</span>
                <Badge>Current</Badge>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
