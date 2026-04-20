import { createFileRoute, Link } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/common/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, GraduationCap, AlertTriangle, CheckSquare, ArrowRight } from "lucide-react";
import { differenceInDays, formatDistanceToNow, subDays, isAfter } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from "recharts";
import { ActivityTimeline } from "@/components/activities/activity-timeline";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Dashboard — Migrate CRM" }, { name: "description", content: "Overview of leads, students, tasks and visa expiries." }] }),
  component: Dashboard,
});

function Dashboard() {
  const leads = useStore((s) => s.leads);
  const students = useStore((s) => s.students);
  const docs = useStore((s) => s.documents);
  const tasks = useStore((s) => s.tasks);
  const pipeline = useStore((s) => s.pipeline);

  const newLeads7d = leads.filter((l) => isAfter(new Date(l.created_at), subDays(new Date(), 7))).length;
  const expiring = docs.filter((d) => d.expires_on && differenceInDays(new Date(d.expires_on), new Date()) <= 30 && differenceInDays(new Date(d.expires_on), new Date()) >= 0);
  const dueToday = tasks.filter((t) => !t.done && differenceInDays(new Date(t.due_at), new Date()) <= 0).length;

  const funnel = pipeline.map((s) => ({ name: s.name, count: leads.filter((l) => l.stage_id === s.id).length, fill: s.color }));

  return (
    <div>
      <PageHeader title="Dashboard" description="Today's pipeline, activity and alerts." />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi icon={Users} label="New leads (7d)" value={newLeads7d} href="/leads" tone="oklch(0.52 0.18 265)" />
        <Kpi icon={GraduationCap} label="Active students" value={students.length} href="/students" tone="oklch(0.65 0.16 150)" />
        <Kpi icon={AlertTriangle} label="Expiring docs (30d)" value={expiring.length} href="/documents" tone="oklch(0.78 0.15 75)" />
        <Kpi icon={CheckSquare} label="Tasks due today" value={dueToday} href="/tasks" tone="oklch(0.6 0.22 27)" />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-base">Lead funnel</CardTitle></CardHeader>
          <CardContent className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnel}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">Expiring documents</CardTitle>
            <Link to="/documents" className="text-xs text-primary hover:underline">View all</Link>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {expiring.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing expiring in 30 days.</p>
            ) : expiring.slice(0, 5).map((d) => {
              const days = differenceInDays(new Date(d.expires_on!), new Date());
              return (
                <div key={d.id} className="flex items-center justify-between rounded-md border border-border p-2">
                  <div>
                    <div className="text-sm font-medium">{d.file_name}</div>
                    <div className="text-[11px] text-muted-foreground capitalize">{d.type}</div>
                  </div>
                  <span className={`text-xs font-medium ${days <= 7 ? "text-destructive" : "text-warning-foreground"}`}>
                    {days}d
                  </span>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">Upcoming tasks</CardTitle>
            <Link to="/tasks" className="text-xs text-primary hover:underline">All tasks</Link>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {tasks.filter((t) => !t.done).slice(0, 5).map((t) => (
              <div key={t.id} className="flex items-center justify-between rounded-md border border-border p-2">
                <div>
                  <div className="text-sm font-medium">{t.title}</div>
                  <div className="text-[11px] text-muted-foreground">Due {formatDistanceToNow(new Date(t.due_at), { addSuffix: true })}</div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
          <ActivityTimeline title="Recent activity" showCompose={false} />
        </div>
      </div>
    </div>
  );
}

function Kpi({ icon: Icon, label, value, href, tone }: { icon: React.ComponentType<{ className?: string }>; label: string; value: number; href: string; tone: string }) {
  return (
    <Link to={href} className="group rounded-lg border border-border bg-card p-4 hover:shadow-md transition">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-md text-white" style={{ background: tone }}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div className="mt-3 text-3xl font-semibold">{value}</div>
    </Link>
  );
}
