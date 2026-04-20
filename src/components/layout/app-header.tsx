import { SidebarTrigger } from "@/components/ui/sidebar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Plus, Bell } from "lucide-react";
import { NewLeadDialog } from "@/components/leads/new-lead-dialog";
import { useState } from "react";

export function AppHeader() {
  const [openNewLead, setOpenNewLead] = useState(false);
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur">
      <SidebarTrigger />
      <div className="relative hidden flex-1 max-w-md md:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search leads, students, documents…" className="pl-9 bg-muted/50" />
      </div>
      <div className="flex-1 md:hidden" />
      <Button variant="ghost" size="icon" aria-label="Notifications">
        <Bell className="h-4 w-4" />
      </Button>
      <Button size="sm" onClick={() => setOpenNewLead(true)}>
        <Plus className="h-4 w-4" /> New Lead
      </Button>
      <NewLeadDialog open={openNewLead} onOpenChange={setOpenNewLead} />
    </header>
  );
}
