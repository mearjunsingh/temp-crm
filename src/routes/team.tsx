import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/common/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar } from "@/components/common/avatar";
import { StatusBadge } from "@/components/common/status-badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Trash2 } from "lucide-react";
import type { Role } from "@/lib/types";
import { toast } from "sonner";

export const Route = createFileRoute("/team")({
  head: () => ({ meta: [{ title: "Team — Migrate CRM" }] }),
  component: TeamPage,
});

const palette = ["oklch(0.65 0.16 265)", "oklch(0.65 0.16 150)", "oklch(0.7 0.15 75)", "oklch(0.65 0.15 27)", "oklch(0.58 0.2 300)", "oklch(0.68 0.12 230)"];

function TeamPage() {
  const team = useStore((s) => s.team);
  const add = useStore((s) => s.addTeam);
  const del = useStore((s) => s.deleteTeam);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<{ name: string; email: string; role: Role }>({ name: "", email: "", role: "counselor" });

  const submit = () => {
    if (!form.name || !form.email) return toast.error("Name and email required");
    add({ ...form, avatarColor: palette[team.length % palette.length] });
    setForm({ name: "", email: "", role: "counselor" }); setOpen(false); toast.success("Team member added");
  };

  return (
    <div>
      <PageHeader title="Team" description="Staff members and access" actions={<Button size="sm" onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Add member</Button>} />
      <Card>
        <CardHeader><CardTitle className="text-base">{team.length} members</CardTitle></CardHeader>
        <CardContent className="grid gap-2 md:grid-cols-2">
          {team.map((m) => (
            <div key={m.id} className="flex items-center justify-between rounded-md border border-border p-3">
              <div className="flex items-center gap-3">
                <Avatar member={m} size={36} />
                <div>
                  <div className="text-sm font-medium">{m.name}</div>
                  <div className="text-xs text-muted-foreground">{m.email}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge tone={m.role === "admin" ? "primary" : "info"} className="capitalize">{m.role}</StatusBadge>
                <Button variant="ghost" size="icon" onClick={() => del(m.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add team member</DialogTitle></DialogHeader>
          <div className="grid gap-3">
            <div className="grid gap-2"><Label>Name</Label><Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} /></div>
            <div className="grid gap-2"><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} /></div>
            <div className="grid gap-2">
              <Label>Role</Label>
              <Select value={form.role} onValueChange={(v) => setForm((f) => ({ ...f, role: v as Role }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="counselor">Counselor</SelectItem>
                  <SelectItem value="staff">Staff</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={submit}>Add</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
