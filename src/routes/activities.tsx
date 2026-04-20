import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/common/page-header";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Activity, ActivityChannel } from "@/lib/types";
import { MessageCircle, Mail, Phone, StickyNote, Smartphone, MessagesSquare, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export const Route = createFileRoute("/activities")({
  head: () => ({ meta: [{ title: "Activities — Migrate CRM" }, { name: "description", content: "Unified timeline of every interaction." }] }),
  component: ActivitiesPage,
});

const channelMeta: Record<ActivityChannel, { icon: React.ComponentType<{ className?: string }>; label: string; tone: string }> = {
  whatsapp: { icon: MessageCircle, label: "WhatsApp", tone: "oklch(0.65 0.16 150)" },
  viber: { icon: MessagesSquare, label: "Viber", tone: "oklch(0.58 0.2 300)" },
  sms: { icon: Smartphone, label: "SMS", tone: "oklch(0.68 0.12 230)" },
  email: { icon: Mail, label: "Email", tone: "oklch(0.52 0.18 265)" },
  call: { icon: Phone, label: "Call", tone: "oklch(0.7 0.15 75)" },
  note: { icon: StickyNote, label: "Note", tone: "oklch(0.55 0.03 260)" },
};

function ActivitiesPage() {
  const [channel, setChannel] = useState<"all" | ActivityChannel>("all");
  const activities = useStore((s) => s.activities);
  const leads = useStore((s) => s.leads);
  const students = useStore((s) => s.students);
  const team = useStore((s) => s.team);

  const filtered = activities
    .filter((a) => channel === "all" || a.channel === channel)
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));

  const contactFor = (a: Activity) => {
    if (a.lead_id) {
      const l = leads.find((x) => x.id === a.lead_id);
      return l ? { label: l.full_name, to: "/leads/$leadId" as const, params: { leadId: l.id } } : null;
    }
    if (a.student_id) {
      const s = students.find((x) => x.id === a.student_id);
      return s ? { label: s.full_name, to: "/students/$studentId" as const, params: { studentId: s.id } } : null;
    }
    return null;
  };

  return (
    <div>
      <PageHeader
        title="Activities"
        description={`${filtered.length} entries across leads and students`}
        actions={
          <Select value={channel} onValueChange={(v) => setChannel(v as ActivityChannel | "all")}>
            <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All channels</SelectItem>
              <SelectItem value="whatsapp">WhatsApp</SelectItem>
              <SelectItem value="viber">Viber</SelectItem>
              <SelectItem value="sms">SMS</SelectItem>
              <SelectItem value="email">Email</SelectItem>
              <SelectItem value="call">Call</SelectItem>
              <SelectItem value="note">Note</SelectItem>
            </SelectContent>
          </Select>
        }
      />

      <div className="rounded-lg border border-border bg-card p-4">
        <ol className="relative">
          {filtered.length === 0 ? (
            <li className="py-10 text-center text-sm text-muted-foreground">No activities match.</li>
          ) : filtered.map((a, i) => {
            const m = channelMeta[a.channel];
            const Icon = m.icon;
            const author = team.find((t) => t.id === a.author_id);
            const contact = contactFor(a);
            return (
              <li key={a.id} className="relative flex gap-3 pb-5">
                {i !== filtered.length - 1 && <span className="absolute left-[14px] top-8 h-full w-px bg-border" />}
                <span className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white" style={{ background: m.tone }}>
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-medium">{m.label}</span>
                    {a.direction === "in" ? (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                        <ArrowDownLeft className="h-2.5 w-2.5" /> in
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                        <ArrowUpRight className="h-2.5 w-2.5" /> out
                      </span>
                    )}
                    {contact && (
                      <Link to={contact.to} params={contact.params} className="text-primary hover:underline">
                        {contact.label}
                      </Link>
                    )}
                    <span className="text-muted-foreground">
                      {formatDistanceToNow(new Date(a.created_at), { addSuffix: true })}
                      {author && ` · ${author.name}`}
                    </span>
                  </div>
                  {a.subject && <div className="mt-0.5 text-sm font-medium">{a.subject}</div>}
                  <p className="mt-0.5 whitespace-pre-wrap text-sm text-foreground/90">{a.body}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
