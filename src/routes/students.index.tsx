import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/common/page-header";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar } from "@/components/common/avatar";
import { Search } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export const Route = createFileRoute("/students/")({
  head: () => ({ meta: [{ title: "Students — Migrate CRM" }, { name: "description", content: "Converted students and their operational records." }] }),
  component: StudentsPage,
});

function StudentsPage() {
  const students = useStore((s) => s.students);
  const team = useStore((s) => s.team);
  const [q, setQ] = useState("");
  const [owner, setOwner] = useState("all");

  const filtered = useMemo(() => students.filter((s) => {
    const assigned = s.assigned_to || [];
    if (owner !== "all") {
      if (owner === "unassigned" && assigned.length > 0) return false;
      if (owner !== "unassigned" && !assigned.includes(owner)) return false;
    }
    if (q && ![s.full_name, s.email, s.phone, s.nationality ?? ""].some((f) => f.toLowerCase().includes(q.toLowerCase()))) return false;
    return true;
  }), [students, q, owner]);

  return (
    <div>
      <PageHeader title="Students" description={`${filtered.length} of ${students.length} students`} />

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search students…" className="pl-9 w-[260px]" />
        </div>
        <Select value={owner} onValueChange={setOwner}>
          <SelectTrigger className="w-[180px]"><SelectValue placeholder="Counselor" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All counselors</SelectItem>
            <SelectItem value="unassigned">Unassigned</SelectItem>
            {team.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Nationality</TableHead>
              <TableHead>Counselors</TableHead>
              <TableHead>Converted</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((s) => {
              const assigned = team.filter((t) => (s.assigned_to || []).includes(t.id));
              return (
                <TableRow key={s.id}>
                  <TableCell>
                    <Link to="/students/$studentId" params={{ studentId: s.id }} className="font-medium hover:text-primary">
                      {s.full_name}
                    </Link>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    <div>{s.email}</div><div>{s.phone}</div>
                  </TableCell>
                  <TableCell className="text-sm">{s.nationality ?? "—"}</TableCell>
                  <TableCell>
                    {assigned.length > 0 ? (
                      <div className="flex -space-x-1.5">
                        {assigned.map(m => <Avatar key={m.id} member={m} size={22} className="ring-2 ring-background" />)}
                      </div>
                    ) : <span className="text-xs text-muted-foreground">Unassigned</span>}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(s.converted_at), { addSuffix: true })}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
