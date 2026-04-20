import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/common/page-header";
import { ActivityTimeline } from "@/components/activities/activity-timeline";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/common/status-badge";
import { Avatar } from "@/components/common/avatar";
import { Mail, Phone, MapPin, ArrowLeft, UserCheck } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export const Route = createFileRoute("/leads/$leadId")({
  head: () => ({ meta: [{ title: "Lead — Migrate CRM" }] }),
  component: LeadDetail,
  notFoundComponent: () => <div className="p-6">Lead not found. <Link to="/leads" className="text-primary">Back</Link></div>,
});

function LeadDetail() {
  const { leadId } = Route.useParams();
  const navigate = useNavigate();
  const lead = useStore((s) => s.leads.find((l) => l.id === leadId));
  const pipeline = useStore((s) => s.pipeline);
  const sources = useStore((s) => s.sources);
  const team = useStore((s) => s.team);
  const setLeadStage = useStore((s) => s.setLeadStage);
  const updateLead = useStore((s) => s.updateLead);
  const convertLead = useStore((s) => s.convertLead);

  if (!lead) return <div className="p-6">Lead not found.</div>;
  const stage = pipeline.find((p) => p.id === lead.stage_id);
  const source = sources.find((s) => s.id === lead.source_id);
  const owner = team.find((t) => t.id === lead.assigned_to);

  const convert = () => {
    const student = convertLead(lead.id);
    toast.success(`${lead.full_name} converted to student`);
    navigate({ to: "/students/$studentId", params: { studentId: student.id } });
  };

  return (
    <div>
      <Button variant="ghost" size="sm" className="mb-3" asChild>
        <Link to="/leads"><ArrowLeft className="h-4 w-4" /> Back to leads</Link>
      </Button>

      <PageHeader
        title={lead.full_name}
        description={lead.country_interest ? `Interested in ${lead.country_interest}` : undefined}
        actions={
          stage?.terminal !== "won" ? (
            <Button onClick={convert}><UserCheck className="h-4 w-4" /> Convert to Student</Button>
          ) : (
            <StatusBadge tone="success" dot>Converted</StatusBadge>
          )
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Contact</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted-foreground" /> {lead.email}</div>
              <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground" /> {lead.phone}</div>
              {lead.country_interest && <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-muted-foreground" /> {lead.country_interest}</div>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Pipeline</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Stage</span>
                <Select value={lead.stage_id} onValueChange={(v) => setLeadStage(lead.id, v)}>
                  <SelectTrigger className="w-[160px] h-8"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {pipeline.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Source</span>
                <StatusBadge tone="primary">{source?.name}</StatusBadge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Owner</span>
                <Select value={lead.assigned_to ?? "_none"} onValueChange={(v) => updateLead(lead.id, { assigned_to: v === "_none" ? undefined : v })}>
                  <SelectTrigger className="w-[160px] h-8">
                    <SelectValue>
                      {owner ? <span className="flex items-center gap-2"><Avatar member={owner} size={18} />{owner.name}</span> : "Unassigned"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_none">Unassigned</SelectItem>
                    {team.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {lead.notes && (
            <Card>
              <CardHeader><CardTitle className="text-base">Notes</CardTitle></CardHeader>
              <CardContent className="whitespace-pre-wrap text-sm text-foreground/90">{lead.notes}</CardContent>
            </Card>
          )}
        </div>

        <div className="lg:col-span-2">
          <ActivityTimeline leadId={lead.id} />
        </div>
      </div>
    </div>
  );
}
