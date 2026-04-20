import { useMemo, useState } from "react";
import {
  DndContext, DragEndEvent, PointerSensor, useSensor, useSensors, useDroppable, DragOverlay,
  DragStartEvent,
} from "@dnd-kit/core";
import { useStore } from "@/lib/store";
import { LeadCard } from "./lead-card";
import type { Lead, PipelineStage } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NewLeadDialog } from "./new-lead-dialog";

function Column({ stage, leads }: { stage: PipelineStage; leads: Lead[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage.id });
  const [openNew, setOpenNew] = useState(false);

  return (
    <div className="flex w-[280px] shrink-0 flex-col rounded-xl bg-muted/40">
      <div className="flex items-center justify-between px-3 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: stage.color }} />
          <h3 className="text-sm font-semibold">{stage.name}</h3>
          <span className="rounded-full bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            {leads.length}
          </span>
        </div>
        <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setOpenNew(true)}>
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          "flex flex-1 flex-col gap-2 p-2 min-h-[120px] rounded-b-xl transition-colors",
          isOver && "bg-primary/5 ring-2 ring-primary/30 ring-inset",
        )}
      >
        {leads.length === 0 ? (
          <div className="flex h-24 items-center justify-center rounded-md border border-dashed border-border text-xs text-muted-foreground">
            Drop leads here
          </div>
        ) : (
          leads.map((l) => <LeadCard key={l.id} lead={l} />)
        )}
      </div>
      <NewLeadDialog open={openNew} onOpenChange={setOpenNew} defaultStage={stage.id} />
    </div>
  );
}

export function LeadsKanban({ leads }: { leads: Lead[] }) {
  const pipeline = useStore((s) => s.pipeline);
  const setLeadStage = useStore((s) => s.setLeadStage);
  const [activeLead, setActiveLead] = useState<Lead | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const byStage = useMemo(() => {
    const map: Record<string, Lead[]> = {};
    pipeline.forEach((s) => (map[s.id] = []));
    leads.forEach((l) => {
      (map[l.stage_id] ||= []).push(l);
    });
    return map;
  }, [leads, pipeline]);

  const onDragStart = (e: DragStartEvent) => {
    const id = String(e.active.id);
    setActiveLead(leads.find((l) => l.id === id) ?? null);
  };

  const onDragEnd = (e: DragEndEvent) => {
    setActiveLead(null);
    const leadId = String(e.active.id);
    const overId = e.over?.id ? String(e.over.id) : null;
    if (!overId) return;
    if (pipeline.find((p) => p.id === overId)) {
      setLeadStage(leadId, overId);
    }
  };

  return (
    <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd}>
      <div className="flex gap-3 overflow-x-auto pb-4">
        {pipeline.map((s) => (
          <Column key={s.id} stage={s} leads={byStage[s.id] ?? []} />
        ))}
      </div>
      <DragOverlay>
        {activeLead && (
          <div className="w-[260px] rotate-1">
            <LeadCard lead={activeLead} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
