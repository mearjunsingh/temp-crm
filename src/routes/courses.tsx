import { createFileRoute } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/common/page-header";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/common/status-badge";

export const Route = createFileRoute("/courses")({
  head: () => ({ meta: [{ title: "Courses & Migration — Migrate CRM" }, { name: "description", content: "Catalog of available courses and migration services." }] }),
  component: CoursesPage,
});

function CoursesPage() {
  const courses = useStore((s) => s.courses);
  const migration = useStore((s) => s.migration);

  return (
    <div>
      <PageHeader title="Courses & Migration" description="Your service catalog." />
      <Tabs defaultValue="courses">
        <TabsList>
          <TabsTrigger value="courses">Courses ({courses.length})</TabsTrigger>
          <TabsTrigger value="migration">Migration services ({migration.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="courses" className="mt-4">
          <div className="rounded-lg border border-border bg-card">
            <Table>
              <TableHeader><TableRow><TableHead>Course</TableHead><TableHead>Provider</TableHead><TableHead>Country</TableHead><TableHead>Level</TableHead><TableHead>Duration</TableHead><TableHead>Fee</TableHead></TableRow></TableHeader>
              <TableBody>
                {courses.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell>{c.provider}</TableCell>
                    <TableCell>{c.country}</TableCell>
                    <TableCell><StatusBadge tone="primary" className="capitalize">{c.level}</StatusBadge></TableCell>
                    <TableCell>{c.duration_months} mo</TableCell>
                    <TableCell>${c.fee.toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
        <TabsContent value="migration" className="mt-4">
          <div className="rounded-lg border border-border bg-card">
            <Table>
              <TableHeader><TableRow><TableHead>Service</TableHead><TableHead>Country</TableHead><TableHead>Description</TableHead><TableHead>Base fee</TableHead></TableRow></TableHeader>
              <TableBody>
                {migration.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell className="font-medium">{m.name}</TableCell>
                    <TableCell>{m.country}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{m.description}</TableCell>
                    <TableCell>${m.base_fee.toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
