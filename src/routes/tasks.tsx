import { createFileRoute, Link } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/common/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { formatDistanceToNow, differenceInDays } from "date-fns";

export const Route = createFileRoute("/tasks")({
  head: () => ({ meta: [{ title: "Tasks — Migrate CRM" }] }),
  component: TasksPage,
});

function TasksPage() {
  const tasks = useStore((s) => s.tasks);
  const team = useStore((s) => s.team);
  const leads = useStore((s) => s.leads);
  const students = useStore((s) => s.students);
  const toggle = useStore((s) => s.toggleTask);

  const open = tasks.filter((t) => !t.done);
  const done = tasks.filter((t) => t.done);

  return (
    <div>
      <PageHeader title="Tasks" description={`${open.length} open · ${done.length} completed`} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Open</CardTitle></CardHeader>
          <CardContent className="flex flex-col gap-2">
            {open.length === 0 ? <p className="text-sm text-muted-foreground">All caught up!</p> : open.map((t) => {
              const d = differenceInDays(new Date(t.due_at), new Date());
              const assignee = team.find((m) => m.id === t.assigned_to);
              const target = t.lead_id ? leads.find((l) => l.id === t.lead_id)?.full_name : t.student_id ? students.find((s) => s.id === t.student_id)?.full_name : null;
              return (
                <div key={t.id} className="flex items-start gap-3 rounded-md border border-border p-3">
                  <Checkbox checked={t.done} onCheckedChange={() => toggle(t.id)} className="mt-0.5" />
                  <div className="flex-1">
                    <div className="text-sm font-medium">{t.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {target && <>For {target} · </>}Due {formatDistanceToNow(new Date(t.due_at), { addSuffix: true })}
                      {assignee && <> · {assignee.name}</>}
                    </div>
                  </div>
                  <span className={`text-xs font-medium ${d < 0 ? "text-destructive" : d === 0 ? "text-warning-foreground" : "text-muted-foreground"}`}>
                    {d < 0 ? `${Math.abs(d)}d late` : d === 0 ? "Today" : `${d}d`}
                  </span>
                </div>
              );
            })}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Completed</CardTitle></CardHeader>
          <CardContent className="flex flex-col gap-2">
            {done.length === 0 ? <p className="text-sm text-muted-foreground">No completed tasks yet.</p> : done.map((t) => (
              <div key={t.id} className="flex items-center gap-3 rounded-md border border-border p-3 opacity-60">
                <Checkbox checked onCheckedChange={() => toggle(t.id)} />
                <span className="text-sm line-through">{t.title}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
