import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStore } from "@/lib/store";
import { Search } from "lucide-react";

export interface LeadFilterValue {
  q: string;
  source: string;
  stage: string;
  owner: string;
}

export function LeadFilters({
  value,
  onChange,
}: {
  value: LeadFilterValue;
  onChange: (v: LeadFilterValue) => void;
}) {
  const sources = useStore((s) => s.sources);
  const pipeline = useStore((s) => s.pipeline);
  const team = useStore((s) => s.team);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={value.q}
          onChange={(e) => onChange({ ...value, q: e.target.value })}
          placeholder="Search name, email, phone…"
          className="pl-9 w-[260px]"
        />
      </div>
      <Select value={value.source} onValueChange={(v) => onChange({ ...value, source: v })}>
        <SelectTrigger className="w-[170px]"><SelectValue placeholder="Source" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All sources</SelectItem>
          {sources.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={value.stage} onValueChange={(v) => onChange({ ...value, stage: v })}>
        <SelectTrigger className="w-[150px]"><SelectValue placeholder="Stage" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All stages</SelectItem>
          {pipeline.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={value.owner} onValueChange={(v) => onChange({ ...value, owner: v })}>
        <SelectTrigger className="w-[170px]"><SelectValue placeholder="Counselor" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All counselors</SelectItem>
          <SelectItem value="unassigned">Unassigned</SelectItem>
          {team.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}
