import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/common/page-header";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { LeadsKanban } from "@/components/leads/leads-kanban";
import { LeadsTable } from "@/components/leads/leads-table";
import { LeadFilters, type LeadFilterValue } from "@/components/leads/lead-filters";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { NewLeadDialog } from "@/components/leads/new-lead-dialog";

export const Route = createFileRoute("/leads/")({
  head: () => ({ meta: [{ title: "Leads — Migrate CRM" }, { name: "description", content: "Pipeline of incoming inquiries with Kanban and list views." }] }),
  component: LeadsPage,
});

function LeadsPage() {
  const leads = useStore((s) => s.leads);
  const [filters, setFilters] = useState<LeadFilterValue>({ q: "", source: "all", stage: "all", owner: "all" });
  const [openNew, setOpenNew] = useState(false);

  const filtered = useMemo(() => {
    return leads.filter((l) => {
      if (filters.source !== "all" && l.source_id !== filters.source) return false;
      if (filters.stage !== "all" && l.stage_id !== filters.stage) return false;
      const assignedCount = (l.assigned_to || []).length;
      if (filters.owner === "unassigned" && assignedCount > 0) return false;
      if (filters.owner !== "all" && filters.owner !== "unassigned" && !(l.assigned_to || []).includes(filters.owner)) return false;
      if (filters.q) {
        const q = filters.q.toLowerCase();
        if (![l.full_name, l.email, l.phone, l.country_interest ?? ""].some((f) => f.toLowerCase().includes(q))) return false;
      }
      return true;
    });
  }, [leads, filters]);

  return (
    <div>
      <PageHeader
        title="Leads"
        description={`${filtered.length} of ${leads.length} leads`}
        actions={
          <Button size="sm" onClick={() => setOpenNew(true)}>
            <Plus className="h-4 w-4" /> New Lead
          </Button>
        }
      />

      <Tabs defaultValue="kanban" className="gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList>
            <TabsTrigger value="kanban">Kanban</TabsTrigger>
            <TabsTrigger value="list">List</TabsTrigger>
          </TabsList>
          <LeadFilters value={filters} onChange={setFilters} />
        </div>

        <TabsContent value="kanban" className="mt-0">
          <LeadsKanban leads={filtered} />
        </TabsContent>
        <TabsContent value="list" className="mt-0">
          <LeadsTable leads={filtered} />
        </TabsContent>
      </Tabs>

      <NewLeadDialog open={openNew} onOpenChange={setOpenNew} />
    </div>
  );
}
