import { useState, useMemo } from "react";
import { useStore } from "@/lib/store";
import type { Activity, ActivityChannel } from "@/lib/types";
import { MessageCircle, Mail, Phone, StickyNote, Smartphone, MessagesSquare, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

const channelMeta: Record<ActivityChannel, { icon: React.ComponentType<{ className?: string }>; label: string; tone: string }> = {
  whatsapp: { icon: MessageCircle, label: "WhatsApp", tone: "oklch(0.65 0.16 150)" },
  viber: { icon: MessagesSquare, label: "Viber", tone: "oklch(0.58 0.2 300)" },
  sms: { icon: Smartphone, label: "SMS", tone: "oklch(0.68 0.12 230)" },
  email: { icon: Mail, label: "Email", tone: "oklch(0.52 0.18 265)" },
  call: { icon: Phone, label: "Call", tone: "oklch(0.7 0.15 75)" },
  note: { icon: StickyNote, label: "Note", tone: "oklch(0.55 0.03 260)" },
};

export function ActivityTimeline({
  leadId,
  studentId,
  title = "Activity timeline",
  showCompose = true,
}: {
  leadId?: string;
  studentId?: string;
  title?: string;
  showCompose?: boolean;
}) {
  const allActivities = useStore((s) => s.activities);
  const activities = useMemo(() => {
    return allActivities
      .filter((a) => (leadId ? a.lead_id === leadId : true) && (studentId ? a.student_id === studentId : true))
      .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  }, [allActivities, leadId, studentId]);
  const team = useStore((s) => s.team);
  const addActivity = useStore((s) => s.addActivity);

  const [channel, setChannel] = useState<ActivityChannel>("note");
  const [body, setBody] = useState("");

  const send = () => {
    if (!body.trim()) return;
    addActivity({
      lead_id: leadId,
      student_id: studentId,
      channel,
      direction: "out",
      body: body.trim(),
      author_id: team[0]?.id,
    });
    setBody("");
    toast.success("Logged");
  };

  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h3 className="text-sm font-semibold">{title}</h3>
        <span className="text-xs text-muted-foreground">{activities.length} entries</span>
      </div>

      {showCompose && (leadId || studentId) && (
        <div className="flex flex-col gap-2 border-b border-border bg-muted/30 p-3">
          <div className="flex items-center gap-2">
            <Select value={channel} onValueChange={(v) => setChannel(v as ActivityChannel)}>
              <SelectTrigger className="w-[140px] h-8"><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(channelMeta).map(([k, m]) => (
                  <SelectItem key={k} value={k}>{m.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="text-xs text-muted-foreground">Logging outbound activity</span>
          </div>
          <Textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Type a message, call note, or memo…"
            rows={2}
          />
          <div className="flex justify-end">
            <Button size="sm" onClick={send}>Log activity</Button>
          </div>
        </div>
      )}

      <ol className="relative p-4">
        {activities.length === 0 ? (
          <li className="py-6 text-center text-sm text-muted-foreground">No activity yet.</li>
        ) : (
          activities.map((a, i) => <TimelineItem key={a.id} activity={a} last={i === activities.length - 1} />)
        )}
      </ol>
    </div>
  );
}

function TimelineItem({ activity, last }: { activity: Activity; last: boolean }) {
  const m = channelMeta[activity.channel];
  const Icon = m.icon;
  const author = useStore((s) => s.team.find((t) => t.id === activity.author_id));
  return (
    <li className="relative flex gap-3 pb-5">
      {!last && <span className="absolute left-[14px] top-8 h-full w-px bg-border" />}
      <span
        className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white"
        style={{ background: m.tone }}
      >
        <Icon className="h-3.5 w-3.5" />
      </span>
      <div className="flex-1">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-medium text-foreground">{m.label}</span>
          {activity.direction === "in" ? (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
              <ArrowDownLeft className="h-2.5 w-2.5" /> in
            </span>
          ) : (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
              <ArrowUpRight className="h-2.5 w-2.5" /> out
            </span>
          )}
          <span className="text-muted-foreground">
            {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
            {author && ` · ${author.name}`}
          </span>
        </div>
        {activity.subject && <div className="mt-0.5 text-sm font-medium">{activity.subject}</div>}
        <p className="mt-0.5 whitespace-pre-wrap text-sm text-foreground/90">{activity.body}</p>
      </div>
    </li>
  );
}
