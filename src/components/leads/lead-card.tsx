import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Link } from "@tanstack/react-router";
import type { Lead } from "@/lib/types";
import { useStore } from "@/lib/store";
import { Avatar } from "@/components/common/avatar";
import { StatusBadge } from "@/components/common/status-badge";
import { Mail, Phone, MapPin, GripVertical } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export function LeadCard({ lead }: { lead: Lead }) {
  const source = useStore((s) => s.sources.find((x) => x.id === lead.source_id));
  const team = useStore((s) => s.team);

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: lead.id,
    data: { leadId: lead.id, stageId: lead.stage_id },
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), opacity: isDragging ? 0.4 : 1 }}
      className="group rounded-lg border border-border bg-card p-3 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between gap-2">
        <Link
          to="/leads/$leadId"
          params={{ leadId: lead.id }}
          className="text-sm font-medium text-foreground hover:text-primary line-clamp-1"
        >
          {lead.full_name}
        </Link>
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab text-muted-foreground opacity-0 group-hover:opacity-100 active:cursor-grabbing"
          aria-label="Drag lead"
        >
          <GripVertical className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-2 flex flex-col gap-1 text-xs text-muted-foreground">
        {lead.country_interest && (
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3 w-3" /> {lead.country_interest}
          </span>
        )}
        <span className="flex items-center gap-1.5 truncate">
          <Mail className="h-3 w-3" /> {lead.email}
        </span>
        <span className="flex items-center gap-1.5">
          <Phone className="h-3 w-3" /> {lead.phone}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <StatusBadge tone="primary">{source?.name ?? "—"}</StatusBadge>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-muted-foreground">
            {formatDistanceToNow(new Date(lead.last_activity_at ?? lead.created_at), { addSuffix: true })}
          </span>
          <div className="flex -space-x-1.5">
            {(lead.assigned_to || []).map(id => {
              const m = team.find(t => t.id === id);
              return <Avatar key={id} member={m} size={20} className="ring-2 ring-card" />;
            })}
            {(lead.assigned_to || []).length === 0 && <Avatar size={20} />}
          </div>
        </div>
      </div>
    </div>
  );
}
