"use client";

import Link from "next/link";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { Avatar } from "@/components/shared/avatar";
import { StarRating } from "@/components/shared/star-rating";
import { Badge } from "@/components/shared/badge";
import { Button } from "@/components/ui/button";
import { users } from "@/lib/mock-data";

export default function TeamPage() {
  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Team" }]} />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Team</h1>
          <p className="text-muted-foreground mt-1">{users.length} members</p>
        </div>
        <Button>Invite Member</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.map((user) => (
          <div
            key={user.id}
            className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <div className="flex items-start gap-4">
              <Avatar name={user.name} size="lg" showOnline isOnline={user.isOnline} />
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold truncate">{user.name}</h3>
                <p className="text-sm text-muted-foreground">{user.department}</p>
                <Badge className="mt-2 capitalize">{user.role}</Badge>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-center">
              <div className="rounded-lg bg-slate-50 p-2 dark:bg-slate-900">
                <p className="text-lg font-bold">{user.currentTasks}</p>
                <p className="text-xs text-muted-foreground">Active Tasks</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-2 dark:bg-slate-900">
                <StarRating value={Math.round(user.performanceScore)} readonly size="sm" />
                <p className="text-xs text-muted-foreground mt-1">{user.performanceScore}/5</p>
              </div>
            </div>
            <Link href={`/team/${user.id}`}>
              <Button variant="outline" size="sm" className="w-full mt-4">
                View Profile
              </Button>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
