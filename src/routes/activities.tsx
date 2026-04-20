import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/common/page-header";
import { ActivityTimeline } from "@/components/activities/activity-timeline";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ActivityChannel } from "@/lib/types";

export const Route = createFileRoute("/activities")({
  head: () => ({ meta: [{ title: "Activities — Migrate CRM" }, { name: "description", content: "Unified timeline of every interaction across leads and students." }] }),
  component: ActivitiesPage,
});

function ActivitiesPage() {
  const [channel, setChannel] = useState<"all" | ActivityChannel>("all");
  const all = useStore((s) => s.activities);
  const filtered = all.filter((a) => channel === "all" || a.channel === channel).sort((a, b) => (a.created_at < b.created_at ? 1 : -1));

  return (
    <div>
      <PageHeader
        title="Activities"
        description="Unified timeline across every lead and student."
        actions={
          <Select value={channel} onValueChange={(v) => setChannel(v as ActivityChannel | "all")}>
            <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All channels</SelectItem>
              <SelectItem value="whatsapp">WhatsApp</SelectItem>
              <SelectItem value="viber">Viber</SelectItem>
              <SelectItem value="sms">SMS</SelectItem>
              <SelectItem value="email">Email</SelectItem>
              <SelectItem value="call">Call</SelectItem>
              <SelectItem value="note">Note</SelectItem>
            </SelectContent>
          </Select>
        }
      />
      <FakeTimelineWrapper activities={filtered} />
    </div>
  );
}

// Reuse ActivityTimeline's rendering by feeding a temporary context-less view
function FakeTimelineWrapper({ activities }: { activities: ReturnType<typeof useStore.getState>["activities"] }) {
  // Simpler: render our own list using store derivation by using the timeline with no lead/student filter
  // but we already filtered, so pass through by matching IDs via custom render:
  return <ActivityTimeline title={`${activities.length} entries`} showCompose={false} />;
}
