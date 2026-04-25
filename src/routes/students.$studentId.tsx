import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/common/page-header";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/common/avatar";
import { StatusBadge } from "@/components/common/status-badge";
import { ActivityTimeline } from "@/components/activities/activity-timeline";
import { ArrowLeft, Mail, Phone, MapPin, Plus, Upload, Trash2, Receipt, DollarSign, CreditCard } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { differenceInDays, format, formatDistanceToNow } from "date-fns";
import type { DocumentType, EnrollmentStatus, PaymentMethod, PaymentStatus } from "@/lib/types";
import { toast } from "sonner";
import { CommunicationPanel } from "@/components/common/communication-panel";
import { TeammateAssignment } from "@/components/common/teammate-assignment";

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { History } from "lucide-react";

export const Route = createFileRoute("/students/$studentId")({
  head: () => ({ meta: [{ title: "Student profile — Migrate CRM" }] }),
  component: StudentDetail,
});

function StudentDetail() {
  const { studentId } = Route.useParams();
  const student = useStore((s) => s.students.find((x) => x.id === studentId));
  const team = useStore((s) => s.team);
  const updateStudent = useStore((s) => s.updateStudent);

  if (!student) return <div className="p-6">Student not found.</div>;
  
  const assignedTeam = team.filter(t => (student.assigned_to || []).includes(t.id));

  return (
    <div className="pb-10">
      <div className="flex items-center justify-between mb-4">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/students"><ArrowLeft className="h-4 w-4" /> Back to students</Link>
        </Button>
        
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <History className="h-4 w-4" /> Activity Timeline
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[400px] sm:w-[540px] overflow-y-auto">
            <SheetHeader className="mb-6">
              <SheetTitle>Activity History</SheetTitle>
            </SheetHeader>
            <ActivityTimeline studentId={student.id} />
          </SheetContent>
        </Sheet>
      </div>

      <PageHeader
        title={student.full_name}
        description={student.nationality ? `${student.nationality} · Converted ${formatDistanceToNow(new Date(student.converted_at), { addSuffix: true })}` : undefined}
        actions={
          <div className="flex -space-x-2">
            {assignedTeam.map(t => (
              <Avatar key={t.id} member={t} size={28} className="ring-2 ring-background" />
            ))}
          </div>
        }
      />

      {/* Top Section: Profile & Assignment */}
      <div className="grid gap-4 md:grid-cols-2 mb-6">
        <Card className="shadow-sm border-primary/10">
          <CardHeader className="py-3 px-4 bg-muted/20 border-b"><CardTitle className="text-sm font-semibold">Student Profile</CardTitle></CardHeader>
          <CardContent className="p-4 grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-1">
              <div className="text-[10px] uppercase font-bold text-muted-foreground">Email</div>
              <div className="flex items-center gap-2 font-medium"><Mail className="h-3.5 w-3.5 text-primary" />{student.email}</div>
            </div>
            <div className="space-y-1">
              <div className="text-[10px] uppercase font-bold text-muted-foreground">Phone</div>
              <div className="flex items-center gap-2 font-medium"><Phone className="h-3.5 w-3.5 text-primary" />{student.phone}</div>
            </div>
            <div className="space-y-1 col-span-2">
              <div className="text-[10px] uppercase font-bold text-muted-foreground">Address</div>
              <div className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-primary" />{student.address || "No address provided"}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-primary/10">
          <CardHeader className="py-3 px-4 bg-muted/20 border-b"><CardTitle className="text-sm font-semibold">Team Assignment</CardTitle></CardHeader>
          <CardContent className="p-4">
            <TeammateAssignment 
              assignedTo={student.assigned_to || []} 
              onChange={(ids) => updateStudent(student.id, { assigned_to: ids })} 
            />
          </CardContent>
        </Card>
      </div>

      {/* Main Section: 3:2 Split (Tabs vs Communication) */}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Tabs defaultValue="courses">
            <TabsList className="w-full justify-start overflow-x-auto scrollbar-hide bg-muted/50 p-1">
              <TabsTrigger value="courses">Courses</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
              <TabsTrigger value="payments">Payments</TabsTrigger>
              <TabsTrigger value="process">Process</TabsTrigger>
            </TabsList>
            <TabsContent value="courses" className="mt-4"><CoursesTab studentId={student.id} /></TabsContent>
            <TabsContent value="documents" className="mt-4"><DocumentsTab studentId={student.id} /></TabsContent>
            <TabsContent value="payments" className="mt-4"><PaymentsTab studentId={student.id} /></TabsContent>
            <TabsContent value="process" className="mt-4"><ProcessTab studentId={student.id} /></TabsContent>
          </Tabs>
        </div>

        <div className="lg:col-span-2">
          <CommunicationPanel 
            studentId={student.id} 
            recipientName={student.full_name} 
            phoneNumber={student.phone} 
            email={student.email} 
          />
        </div>
      </div>
    </div>
  );
}

const enrollLabels: Record<EnrollmentStatus, string> = {
  enquiry: "Enquiry", applied: "Applied", offer_received: "Offer received", accepted: "Accepted", enrolled: "Enrolled", withdrawn: "Withdrawn",
};

function CoursesTab({ studentId }: { studentId: string }) {
  const allStudentCourses = useStore((s) => s.studentCourses);
  const rows = useMemo(() => allStudentCourses.filter((x) => x.student_id === studentId), [allStudentCourses, studentId]);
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
  const allDocs = useStore((s) => s.documents);
  const docs = useMemo(() => allDocs.filter((d) => d.student_id === studentId), [allDocs, studentId]);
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

function PaymentsTab({ studentId }: { studentId: string }) {
  const allPayments = useStore((s) => s.payments);
  const payments = useMemo(() => allPayments.filter((p) => p.student_id === studentId), [allPayments, studentId]);
  const addPayment = useStore((s) => s.addPayment);

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ amount: "", method: "online" as PaymentMethod, notes: "" });

  const submit = () => {
    if (!form.amount) return;
    addPayment({
      student_id: studentId,
      amount: parseFloat(form.amount),
      currency: "USD",
      status: "completed",
      method: form.method,
      notes: form.notes || undefined,
    });
    setForm({ amount: "", method: "online", notes: "" });
    setOpen(false);
    toast.success("Payment recorded");
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-base">Payment Logs</CardTitle>
        <Button size="sm" onClick={() => setOpen(true)}><DollarSign className="h-4 w-4" /> Record Payment</Button>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {payments.length === 0 ? <p className="text-sm text-muted-foreground">No payments recorded.</p> : payments.map((p) => (
          <div key={p.id} className="flex items-center justify-between rounded-md border border-border p-3">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                {p.method === "online" ? <CreditCard className="h-4 w-4" /> : <Receipt className="h-4 w-4" />}
              </div>
              <div>
                <div className="text-sm font-medium">{p.currency} {p.amount.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">{format(new Date(p.created_at), "PP")} · {p.method.replace("_", " ")}</div>
              </div>
            </div>
            <StatusBadge tone="success" dot>Completed</StatusBadge>
          </div>
        ))}
      </CardContent>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Record Payment</DialogTitle><DialogDescription>Log a manual payment for this student.</DialogDescription></DialogHeader>
          <div className="grid gap-3">
            <div className="grid gap-2">
              <Label>Amount (USD)</Label>
              <Input type="number" value={form.amount} onChange={(e) => setForm(f => ({ ...f, amount: e.target.value }))} placeholder="0.00" />
            </div>
            <div className="grid gap-2">
              <Label>Method</Label>
              <Select value={form.method} onValueChange={(v) => setForm(f => ({ ...f, method: v as PaymentMethod }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="online">Online</SelectItem>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="cheque">Cheque</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Notes</Label>
              <Input value={form.notes} onChange={(e) => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Optional reference or notes" />
            </div>
          </div>
          <DialogFooter><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={submit}>Record</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function ProcessTab({ studentId }: { studentId: string }) {
  const allProcess = useStore((s) => s.studentProcess);
  const rows = useMemo(() => allProcess.filter((x) => x.student_id === studentId), [allProcess, studentId]);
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
