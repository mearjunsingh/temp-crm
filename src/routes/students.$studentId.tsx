import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/common/page-header";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/common/avatar";
import { StatusBadge } from "@/components/common/status-badge";
import { ActivityTimeline } from "@/components/activities/activity-timeline";
import { ArrowLeft, Mail, Phone, MapPin, Plus, Upload, Trash2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { differenceInDays, format, formatDistanceToNow } from "date-fns";
import type { DocumentType, EnrollmentStatus } from "@/lib/types";
import { toast } from "sonner";

export const Route = createFileRoute("/students/$studentId")({
  head: () => ({ meta: [{ title: "Student profile — Migrate CRM" }] }),
  component: StudentDetail,
});

function StudentDetail() {
  const { studentId } = Route.useParams();
  const student = useStore((s) => s.students.find((x) => x.id === studentId));
  const team = useStore((s) => s.team);
  if (!student) return <div className="p-6">Student not found.</div>;
  const owner = team.find((t) => t.id === student.assigned_to);

  return (
    <div>
      <Button variant="ghost" size="sm" className="mb-3" asChild>
        <Link to="/students"><ArrowLeft className="h-4 w-4" /> Back to students</Link>
      </Button>

      <PageHeader
        title={student.full_name}
        description={student.nationality ? `${student.nationality} · Converted ${formatDistanceToNow(new Date(student.converted_at), { addSuffix: true })}` : undefined}
        actions={owner && <div className="flex items-center gap-2"><Avatar member={owner} size={24} /><span className="text-sm text-muted-foreground">{owner.name}</span></div>}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader><CardTitle className="text-base">Profile</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted-foreground" />{student.email}</div>
            <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground" />{student.phone}</div>
            {student.address && <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-muted-foreground" />{student.address}</div>}
            {student.dob && <div className="text-muted-foreground">DOB: {student.dob}</div>}
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
          <Tabs defaultValue="timeline">
            <TabsList>
              <TabsTrigger value="timeline">Timeline</TabsTrigger>
              <TabsTrigger value="courses">Courses</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
              <TabsTrigger value="process">Process</TabsTrigger>
            </TabsList>
            <TabsContent value="timeline" className="mt-4"><ActivityTimeline studentId={student.id} /></TabsContent>
            <TabsContent value="courses" className="mt-4"><CoursesTab studentId={student.id} /></TabsContent>
            <TabsContent value="documents" className="mt-4"><DocumentsTab studentId={student.id} /></TabsContent>
            <TabsContent value="process" className="mt-4"><ProcessTab studentId={student.id} /></TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

const enrollLabels: Record<EnrollmentStatus, string> = {
  enquiry: "Enquiry", applied: "Applied", offer_received: "Offer received", accepted: "Accepted", enrolled: "Enrolled", withdrawn: "Withdrawn",
};

function CoursesTab({ studentId }: { studentId: string }) {
  const rows = useStore((s) => s.studentCourses.filter((x) => x.student_id === studentId));
  const courses = useStore((s) => s.courses);
  const migration = useStore((s) => s.migration);
  const addSC = useStore((s) => s.addStudentCourse);
  const updateSC = useStore((s) => s.updateStudentCourse);

  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<"course" | "migration">("course");
  const [refId, setRefId] = useState("");

  const submit = () => {
    if (!refId) return;
    addSC({
      student_id: studentId,
      course_id: kind === "course" ? refId : undefined,
      migration_service_id: kind === "migration" ? refId : undefined,
      status: "enquiry",
    });
    setRefId(""); setOpen(false); toast.success("Enrollment added");
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-base">Courses & Migration services</CardTitle>
        <Button size="sm" onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Enroll</Button>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {rows.length === 0 ? <p className="text-sm text-muted-foreground">No enrollments yet.</p> : rows.map((r) => {
          const c = courses.find((x) => x.id === r.course_id);
          const m = migration.find((x) => x.id === r.migration_service_id);
          const title = c?.name ?? m?.name ?? "—";
          const subtitle = c ? `${c.provider} · ${c.country}` : m ? m.country : "";
          return (
            <div key={r.id} className="flex items-center justify-between rounded-md border border-border p-3">
              <div>
                <div className="text-sm font-medium">{title}</div>
                <div className="text-xs text-muted-foreground">{subtitle}</div>
              </div>
              <Select value={r.status} onValueChange={(v) => updateSC(r.id, { status: v as EnrollmentStatus })}>
                <SelectTrigger className="w-[160px] h-8"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(enrollLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          );
        })}
      </CardContent>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add enrollment</DialogTitle><DialogDescription>Link a course or migration service.</DialogDescription></DialogHeader>
          <div className="grid gap-3">
            <div className="grid gap-2">
              <Label>Type</Label>
              <Select value={kind} onValueChange={(v) => { setKind(v as "course" | "migration"); setRefId(""); }}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="course">Course</SelectItem>
                  <SelectItem value="migration">Migration service</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>{kind === "course" ? "Course" : "Migration service"}</Label>
              <Select value={refId} onValueChange={setRefId}>
                <SelectTrigger><SelectValue placeholder="Select…" /></SelectTrigger>
                <SelectContent>
                  {(kind === "course" ? courses : migration).map((x) => (
                    <SelectItem key={x.id} value={x.id}>{x.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={submit}>Add</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function DocumentsTab({ studentId }: { studentId: string }) {
  const docs = useStore((s) => s.documents.filter((d) => d.student_id === studentId));
  const addDoc = useStore((s) => s.addDocument);
  const updateDoc = useStore((s) => s.updateDocument);
  const deleteDoc = useStore((s) => s.deleteDocument);

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<{ type: DocumentType; file_name: string; expires_on: string }>({ type: "passport", file_name: "", expires_on: "" });

  const submit = () => {
    if (!form.file_name) { toast.error("File name required"); return; }
    addDoc({ student_id: studentId, type: form.type, file_name: form.file_name, status: "pending", expires_on: form.expires_on || undefined });
    setForm({ type: "passport", file_name: "", expires_on: "" }); setOpen(false); toast.success("Document added");
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-base">Documents</CardTitle>
        <Button size="sm" onClick={() => setOpen(true)}><Upload className="h-4 w-4" /> Upload</Button>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {docs.length === 0 ? <p className="text-sm text-muted-foreground">No documents.</p> : docs.map((d) => {
          const days = d.expires_on ? differenceInDays(new Date(d.expires_on), new Date()) : null;
          const expTone = days == null ? "neutral" : days < 0 ? "destructive" : days <= 30 ? "warning" : "success";
          const statusTone = d.status === "verified" ? "success" : d.status === "rejected" ? "destructive" : "warning";
          return (
            <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border p-3">
              <div>
                <div className="text-sm font-medium">{d.file_name}</div>
                <div className="text-xs text-muted-foreground capitalize">{d.type.replace("_", " ")}</div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {d.expires_on && <StatusBadge tone={expTone}>{days! < 0 ? `Expired ${Math.abs(days!)}d ago` : `Expires in ${days}d`}</StatusBadge>}
                <Select value={d.status} onValueChange={(v) => updateDoc(d.id, { status: v as "pending" | "verified" | "rejected" })}>
                  <SelectTrigger className="w-[140px] h-8"><SelectValue><StatusBadge tone={statusTone} dot>{d.status}</StatusBadge></SelectValue></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending review</SelectItem>
                    <SelectItem value="verified">Verified</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => deleteDoc(d.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
              </div>
            </div>
          );
        })}
      </CardContent>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Upload document</DialogTitle><DialogDescription>Metadata-only upload (demo).</DialogDescription></DialogHeader>
          <div className="grid gap-3">
            <div className="grid gap-2">
              <Label>Type</Label>
              <Select value={form.type} onValueChange={(v) => setForm((f) => ({ ...f, type: v as DocumentType }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["passport", "transcript", "visa", "ielts", "offer_letter", "financial", "other"].map((t) => (
                    <SelectItem key={t} value={t} className="capitalize">{t.replace("_", " ")}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2"><Label>File name</Label><Input value={form.file_name} onChange={(e) => setForm((f) => ({ ...f, file_name: e.target.value }))} placeholder="e.g. passport.pdf" /></div>
            <div className="grid gap-2"><Label>Expires on (optional)</Label><Input type="date" value={form.expires_on} onChange={(e) => setForm((f) => ({ ...f, expires_on: e.target.value }))} /></div>
          </div>
          <DialogFooter><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={submit}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function ProcessTab({ studentId }: { studentId: string }) {
  const rows = useStore((s) => s.studentProcess.filter((x) => x.student_id === studentId));
  const stages = useStore((s) => s.processStages);
  const migration = useStore((s) => s.migration);
  const setStage = useStore((s) => s.setProcessStage);

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Migration process</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-3">
        {rows.length === 0 ? <p className="text-sm text-muted-foreground">No active migration processes.</p> : rows.map((r) => {
          const svc = migration.find((m) => m.id === r.service_id);
          const currentIdx = stages.find((s) => s.id === r.stage_id)?.order ?? 0;
          return (
            <div key={r.id} className="rounded-md border border-border p-3">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium">{svc?.name}</div>
                  <div className="text-xs text-muted-foreground">Entered {format(new Date(r.entered_at), "PP")}</div>
                </div>
                <Select value={r.stage_id} onValueChange={(v) => setStage(studentId, r.service_id, v)}>
                  <SelectTrigger className="w-[170px] h-8"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {stages.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-1">
                {stages.map((s, i) => (
                  <div key={s.id} className="flex flex-1 flex-col items-center gap-1">
                    <div className={`h-1.5 w-full rounded-full ${i <= currentIdx ? "bg-primary" : "bg-muted"}`} />
                    <span className={`text-[10px] ${i === currentIdx ? "font-medium text-primary" : "text-muted-foreground"}`}>{s.name}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
