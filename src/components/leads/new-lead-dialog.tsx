import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useStore } from "@/lib/store";
import { toast } from "sonner";

const schema = z.object({
  full_name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email required"),
  phone: z.string().min(5, "Phone required"),
  country_interest: z.string().optional(),
  source_id: z.string().min(1),
  stage_id: z.string().min(1),
  assigned_to: z.string().optional(),
  notes: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export function NewLeadDialog({
  open,
  onOpenChange,
  defaultStage,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  defaultStage?: string;
}) {
  const sources = useStore((s) => s.sources);
  const pipeline = useStore((s) => s.pipeline);
  const team = useStore((s) => s.team);
  const addLead = useStore((s) => s.addLead);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      full_name: "", email: "", phone: "", country_interest: "",
      source_id: "src_manual",
      stage_id: defaultStage ?? pipeline[0]?.id ?? "",
      assigned_to: "",
      notes: "",
    },
  });

  const onSubmit = (v: FormValues) => {
    addLead({
      full_name: v.full_name,
      email: v.email,
      phone: v.phone,
      country_interest: v.country_interest,
      source_id: v.source_id,
      stage_id: v.stage_id,
      assigned_to: v.assigned_to ? [v.assigned_to] : [],
      notes: v.notes,
    });
    toast.success("Lead created");
    form.reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>New Lead</DialogTitle>
          <DialogDescription>Add an inquiry to the pipeline.</DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
          <div className="grid gap-2">
            <Label>Full name</Label>
            <Input {...form.register("full_name")} />
            {form.formState.errors.full_name && (
              <p className="text-xs text-destructive">{form.formState.errors.full_name.message}</p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label>Email</Label>
              <Input type="email" {...form.register("email")} />
              {form.formState.errors.email && (
                <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
              )}
            </div>
            <div className="grid gap-2">
              <Label>Phone</Label>
              <Input {...form.register("phone")} />
              {form.formState.errors.phone && (
                <p className="text-xs text-destructive">{form.formState.errors.phone.message}</p>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label>Country interest</Label>
              <Input {...form.register("country_interest")} placeholder="Canada, UK…" />
            </div>
            <div className="grid gap-2">
              <Label>Source</Label>
              <Select value={form.watch("source_id")} onValueChange={(v) => form.setValue("source_id", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {sources.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label>Stage</Label>
              <Select value={form.watch("stage_id")} onValueChange={(v) => form.setValue("stage_id", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {pipeline.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Assign to</Label>
              <Select value={form.watch("assigned_to") || "_none"} onValueChange={(v) => form.setValue("assigned_to", v === "_none" ? "" : v)}>
                <SelectTrigger><SelectValue placeholder="Unassigned" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="_none">Unassigned</SelectItem>
                  {team.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid gap-2">
            <Label>Notes</Label>
            <Textarea rows={3} {...form.register("notes")} />
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">Create lead</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
