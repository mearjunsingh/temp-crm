import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/common/page-header";
import { ActivityTimeline } from "@/components/activities/activity-timeline";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/common/status-badge";
import { Avatar } from "@/components/common/avatar";
import { Mail, Phone, MapPin, ArrowLeft, UserCheck, Briefcase } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { TeammateAssignment } from "@/components/common/teammate-assignment";
import { CommunicationPanel } from "@/components/common/communication-panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { History } from "lucide-react";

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
  const setLeadStage = useStore((s) => s.setLeadStage);
  const updateLead = useStore((s) => s.updateLead);
  const convertLead = useStore((s) => s.convertLead);

  if (!lead) return <div className="p-6">Lead not found.</div>;
  const stage = pipeline.find((p) => p.id === lead.stage_id);
  const source = sources.find((s) => s.id === lead.source_id);

  const convert = () => {
    const student = convertLead(lead.id);
    toast.success(`${lead.full_name} converted to student`);
    navigate({ to: "/students/$studentId", params: { studentId: student.id } });
  };

  return (
    <div className="pb-10">
      <div className="flex items-center justify-between mb-4">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/leads"><ArrowLeft className="h-4 w-4" /> Back to leads</Link>
        </Button>
        
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <History className="h-4 w-4" /> View Activity
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[400px] sm:w-[540px] overflow-y-auto">
            <SheetHeader className="mb-6">
              <SheetTitle>Lead Activity Timeline</SheetTitle>
            </SheetHeader>
            <ActivityTimeline leadId={lead.id} />
          </SheetContent>
        </Sheet>
      </div>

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

      {/* Top Section: Profile & Assignment */}
      <div className="grid gap-4 md:grid-cols-2 mb-6">
        <Card className="shadow-sm border-primary/10">
          <CardHeader className="py-3 px-4 bg-muted/20 border-b"><CardTitle className="text-sm font-semibold">Contact Information</CardTitle></CardHeader>
          <CardContent className="p-4 grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-1">
              <div className="text-[10px] uppercase font-bold text-muted-foreground">Email</div>
              <div className="flex items-center gap-2 font-medium"><Mail className="h-3.5 w-3.5 text-primary" />{lead.email}</div>
            </div>
            <div className="space-y-1">
              <div className="text-[10px] uppercase font-bold text-muted-foreground">Phone</div>
              <div className="flex items-center gap-2 font-medium"><Phone className="h-3.5 w-3.5 text-primary" />{lead.phone}</div>
            </div>
            <div className="space-y-1 col-span-2 flex items-center gap-4 pt-2 border-t">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Source:</span>
                <StatusBadge tone="primary">{source?.name}</StatusBadge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-primary/10">
          <CardHeader className="py-3 px-4 bg-muted/20 border-b"><CardTitle className="text-sm font-semibold">Stage & Assignment</CardTitle></CardHeader>
          <CardContent className="p-4 grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-muted-foreground">Current Stage</label>
              <Select value={lead.stage_id} onValueChange={(v) => setLeadStage(lead.id, v)}>
                <SelectTrigger className="w-full h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {pipeline.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-muted-foreground">Assignees</label>
              <TeammateAssignment 
                assignedTo={lead.assigned_to || []} 
                onChange={(ids) => updateLead(lead.id, { assigned_to: ids })} 
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Section: 3:2 Split (Tabs vs Communication) */}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Tabs defaultValue="notes">
            <TabsList className="bg-muted/50 p-1">
              <TabsTrigger value="notes">Notes</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
            </TabsList>
            <TabsContent value="notes" className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  {lead.notes ? (
                    <div className="whitespace-pre-wrap text-sm text-foreground/90">{lead.notes}</div>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">No notes added yet.</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="documents" className="mt-4">
              <Card className="bg-muted/5 border-dashed">
                <CardContent className="pt-6 text-sm text-muted-foreground italic text-center">
                  Document management is available after conversion to student.
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="lg:col-span-2">
          <CommunicationPanel 
            leadId={lead.id} 
            recipientName={lead.full_name} 
            phoneNumber={lead.phone} 
            email={lead.email} 
          />
        </div>
      </div>
    </div>
  );
}
