import { useStore } from "@/lib/store";
import { Avatar } from "./avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function TeammateAssignment({
  assignedTo,
  onChange,
}: {
  assignedTo: string[];
  onChange: (ids: string[]) => void;
}) {
  const team = useStore((s) => s.team);
  const [open, setOpen] = useState(false);

  const assignedMembers = team.filter((m) => assignedTo.includes(m.id));
  const unassignedMembers = team.filter((m) => !assignedTo.includes(m.id));

  const toggle = (id: string) => {
    if (assignedTo.includes(id)) {
      onChange(assignedTo.filter((x) => x !== id));
    } else {
      onChange([...assignedTo, id]);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {assignedMembers.length === 0 && (
          <span className="text-sm text-muted-foreground italic">No one assigned</span>
        )}
        {assignedMembers.map((m) => (
          <Badge key={m.id} variant="secondary" className="pl-1 pr-1.5 py-0.5 gap-1.5 h-7">
            <Avatar member={m} size={20} />
            {m.name}
            <button
              onClick={() => toggle(m.id)}
              className="ml-0.5 rounded-full outline-none ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2"
            >
              <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
            </button>
          </Badge>
        ))}
        
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="h-7 border-dashed gap-1 px-2">
              <Plus className="h-3.5 w-3.5" />
              Assign
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[200px] p-0" align="start">
            <Command>
              <CommandInput placeholder="Search team..." />
              <CommandList>
                <CommandEmpty>No results.</CommandEmpty>
                <CommandGroup>
                  {team.map((member) => (
                    <CommandItem
                      key={member.id}
                      onSelect={() => {
                        toggle(member.id);
                        setOpen(false);
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <Avatar member={member} size={18} />
                        <span>{member.name}</span>
                        {assignedTo.includes(member.id) && (
                          <span className="ml-auto text-primary font-bold">✓</span>
                        )}
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
