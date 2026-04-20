import { createFileRoute, Link } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/common/page-header";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/common/status-badge";
import { differenceInDays, format } from "date-fns";
import { AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/documents")({
  head: () => ({ meta: [{ title: "Documents — Migrate CRM" }, { name: "description", content: "Secure repository with expiry tracking and status tags." }] }),
  component: DocumentsPage,
});

function DocumentsPage() {
  const docs = useStore((s) => s.documents).slice().sort((a, b) => {
    const ae = a.expires_on ? new Date(a.expires_on).getTime() : Infinity;
    const be = b.expires_on ? new Date(b.expires_on).getTime() : Infinity;
    return ae - be;
  });
  const students = useStore((s) => s.students);

  const soon = docs.filter((d) => d.expires_on && differenceInDays(new Date(d.expires_on), new Date()) <= 30);

  return (
    <div>
      <PageHeader title="Documents" description="Passports, transcripts, visas and supporting files." />

      {soon.length > 0 && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-warning/40 bg-warning/10 px-4 py-3 text-sm">
          <AlertTriangle className="h-4 w-4 text-warning-foreground" />
          <span><strong>{soon.length}</strong> document{soon.length === 1 ? "" : "s"} expiring within 30 days.</span>
        </div>
      )}

      <div className="rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow><TableHead>File</TableHead><TableHead>Type</TableHead><TableHead>Student</TableHead><TableHead>Status</TableHead><TableHead>Expiry</TableHead><TableHead>Uploaded</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {docs.map((d) => {
              const st = students.find((s) => s.id === d.student_id);
              const days = d.expires_on ? differenceInDays(new Date(d.expires_on), new Date()) : null;
              const expTone = days == null ? "neutral" : days < 0 ? "destructive" : days <= 30 ? "warning" : "success";
              const statusTone = d.status === "verified" ? "success" : d.status === "rejected" ? "destructive" : "warning";
              return (
                <TableRow key={d.id}>
                  <TableCell className="font-medium">{d.file_name}</TableCell>
                  <TableCell className="capitalize">{d.type.replace("_", " ")}</TableCell>
                  <TableCell>{st && <Link to="/students/$studentId" params={{ studentId: st.id }} className="text-primary hover:underline">{st.full_name}</Link>}</TableCell>
                  <TableCell><StatusBadge tone={statusTone} dot className="capitalize">{d.status}</StatusBadge></TableCell>
                  <TableCell>
                    {d.expires_on ? (
                      <StatusBadge tone={expTone}>
                        {days! < 0 ? `Expired ${Math.abs(days!)}d ago` : `${days}d · ${format(new Date(d.expires_on), "PP")}`}
                      </StatusBadge>
                    ) : <span className="text-xs text-muted-foreground">—</span>}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{format(new Date(d.uploaded_at), "PP")}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
