import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  DndContext, DragEndEvent, PointerSensor, useDroppable, useDraggable, useSensor, useSensors,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/common/page-header";
import { cn } from "@/lib/utils";
import { GripVertical } from "lucide-react";

export const Route = createFileRoute("/process")({
  head: () => ({ meta: [{ title: "Process — Migrate CRM" }, { name: "description", content: "Visual pipeline for migration stages across all students." }] }),
  component: ProcessPage,
});

function ProcessPage() {
  const stages = useStore((s) => s.processStages).slice().sort((a, b) => a.order - b.order);
  const rows = useStore((s) => s.studentProcess);
  const students = useStore((s) => s.students);
  const services = useStore((s) => s.migration);
  const setStage = useStore((s) => s.setProcessStage);

  const byStage = useMemo(() => {
    const m: Record<string, typeof rows> = {};
    stages.forEach((s) => (m[s.id] = []));
    rows.forEach((r) => (m[r.stage_id] ||= []).push(r));
    return m;
  }, [rows, stages]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const onDragEnd = (e: DragEndEvent) => {
    const stageId = e.over?.id ? String(e.over.id) : null;
    if (!stageId) return;
    const [student_id, service_id] = String(e.active.id).split("::");
    setStage(student_id, service_id, stageId);
  };

  return (
    <div>
      <PageHeader title="Migration process" description="Drag students between visa stages." />
      <DndContext sensors={sensors} onDragEnd={onDragEnd}>
        <div className="flex gap-3 overflow-x-auto pb-4">
          {stages.map((s) => (
            <ProcessColumn key={s.id} id={s.id} name={s.name} count={byStage[s.id]?.length ?? 0}>
              {(byStage[s.id] ?? []).map((r) => {
                const st = students.find((x) => x.id === r.student_id);
                const sv = services.find((x) => x.id === r.service_id);
                if (!st || !sv) return null;
                return <ProcessCard key={r.id} id={`${r.student_id}::${r.service_id}`} student={st.full_name} service={sv.name} studentId={st.id} />;
              })}
            </ProcessColumn>
          ))}
        </div>
      </DndContext>
    </div>
  );
}

function ProcessColumn({ id, name, count, children }: { id: string; name: string; count: number; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div className="flex w-[260px] shrink-0 flex-col rounded-xl bg-muted/40">
      <div className="flex items-center justify-between px-3 py-2.5">
        <h3 className="text-sm font-semibold">{name}</h3>
        <span className="rounded-full bg-background px-2 py-0.5 text-[11px] text-muted-foreground">{count}</span>
      </div>
      <div ref={setNodeRef} className={cn("flex flex-1 flex-col gap-2 p-2 min-h-[120px]", isOver && "bg-primary/5 ring-2 ring-primary/30 ring-inset")}>
        {children}
      </div>
    </div>
  );
}

function ProcessCard({ id, student, service, studentId }: { id: string; student: string; service: string; studentId: string }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), opacity: isDragging ? 0.4 : 1 }}
      className="group rounded-lg border border-border bg-card p-3 shadow-sm"
    >
      <div className="flex items-start justify-between">
        <Link to="/students/$studentId" params={{ studentId }} className="text-sm font-medium hover:text-primary">{student}</Link>
        <button {...attributes} {...listeners} className="cursor-grab text-muted-foreground opacity-0 group-hover:opacity-100"><GripVertical className="h-4 w-4" /></button>
      </div>
      <div className="mt-1 text-xs text-muted-foreground">{service}</div>
    </div>
  );
}
