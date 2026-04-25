import { useStore } from "@/lib/store";
import type { Lead } from "@/lib/types";
import { Link } from "@tanstack/react-router";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/common/status-badge";
import { Avatar } from "@/components/common/avatar";
import { formatDistanceToNow } from "date-fns";

export function LeadsTable({ leads }: { leads: Lead[] }) {
  const sources = useStore((s) => s.sources);
  const team = useStore((s) => s.team);
  const pipeline = useStore((s) => s.pipeline);

  return (
    <div className="rounded-lg border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Country</TableHead>
            <TableHead>Source</TableHead>
            <TableHead>Stage</TableHead>
            <TableHead>Owner</TableHead>
            <TableHead>Last activity</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {leads.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="py-10 text-center text-sm text-muted-foreground">
                No leads match your filters.
              </TableCell>
            </TableRow>
          ) : (
            leads.map((l) => {
              const src = sources.find((s) => s.id === l.source_id);
              const stage = pipeline.find((s) => s.id === l.stage_id);
              const assigned = team.filter((t) => (l.assigned_to || []).includes(t.id));
              return (
                <TableRow key={l.id}>
                  <TableCell>
                    <Link to="/leads/$leadId" params={{ leadId: l.id }} className="font-medium hover:text-primary">
                      {l.full_name}
                    </Link>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    <div>{l.email}</div>
                    <div>{l.phone}</div>
                  </TableCell>
                  <TableCell className="text-sm">{l.country_interest ?? "—"}</TableCell>
                  <TableCell><StatusBadge tone="primary">{src?.name ?? "—"}</StatusBadge></TableCell>
                  <TableCell>
                    <StatusBadge tone={stage?.terminal === "won" ? "success" : stage?.terminal === "lost" ? "destructive" : "info"} dot>
                      {stage?.name ?? "—"}
                    </StatusBadge>
                  </TableCell>
                  <TableCell>
                    {assigned.length > 0 ? (
                      <div className="flex -space-x-1.5">
                        {assigned.map(m => <Avatar key={m.id} member={m} size={22} className="ring-2 ring-background" />)}
                      </div>
                    ) : <span className="text-xs text-muted-foreground">Unassigned</span>}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(l.last_activity_at ?? l.created_at), { addSuffix: true })}
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
