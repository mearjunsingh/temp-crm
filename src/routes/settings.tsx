import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/common/page-header";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge } from "@/components/common/status-badge";
import { Facebook, MessageCircle, Webhook, Link2, Mail, Smartphone, MessagesSquare, Copy, Check, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Settings — Migrate CRM" }, { name: "description", content: "Lead sources, channels, pipeline and lead form configuration." }] }),
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <div>
      <PageHeader title="Settings" description="Configure lead sources, channels, pipeline and public lead form." />
      <Tabs defaultValue="sources">
        <TabsList>
          <TabsTrigger value="sources">Lead sources</TabsTrigger>
          <TabsTrigger value="channels">Activity channels</TabsTrigger>
          <TabsTrigger value="form">Public lead form</TabsTrigger>
          <TabsTrigger value="pipeline">Pipeline stages</TabsTrigger>
        </TabsList>
        <TabsContent value="sources" className="mt-4"><SourcesTab /></TabsContent>
        <TabsContent value="channels" className="mt-4"><ChannelsTab /></TabsContent>
        <TabsContent value="form" className="mt-4"><FormBuilderTab /></TabsContent>
        <TabsContent value="pipeline" className="mt-4"><PipelineTab /></TabsContent>
      </Tabs>
    </div>
  );
}

function SourcesTab() {
  const sources = useStore((s) => s.sources);
  const toggle = useStore((s) => s.toggleSource);
  const meta: Record<string, { icon: React.ComponentType<{ className?: string }>; desc: string }> = {
    meta: { icon: Facebook, desc: "Sync leads from Facebook & Instagram Lead Ads via Meta Graph API." },
    whatsapp: { icon: MessageCircle, desc: "Capture inbound WhatsApp Business messages as leads." },
    webhook: { icon: Webhook, desc: "POST new leads to a unique webhook URL from any source." },
    webform: { icon: Link2, desc: "Shareable public lead capture form." },
    referral: { icon: Plus, desc: "Manual referrals from partners." },
    manual: { icon: Plus, desc: "Entered by staff directly in the CRM." },
  };

  return (
    <div className="grid gap-3 md:grid-cols-2">
      {sources.map((s) => {
        const M = meta[s.type];
        const Icon = M?.icon ?? Plus;
        return (
          <Card key={s.id}>
            <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary"><Icon className="h-5 w-5" /></span>
                <div>
                  <CardTitle className="text-base">{s.name}</CardTitle>
                  <p className="mt-0.5 text-xs text-muted-foreground">{M?.desc}</p>
                </div>
              </div>
              <StatusBadge tone={s.connected ? "success" : "neutral"} dot>{s.connected ? "Connected" : "Not connected"}</StatusBadge>
            </CardHeader>
            <CardContent>
              {s.type === "webhook" && s.webhookUrl && <WebhookDisplay url={s.webhookUrl} />}
              <Button size="sm" variant={s.connected ? "outline" : "default"} onClick={() => toggle(s.id)} className="mt-3">
                {s.connected ? "Disconnect" : "Connect"}
              </Button>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function WebhookDisplay({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center gap-2 rounded-md border border-border bg-muted/40 p-2">
      <code className="flex-1 truncate text-xs">{url}</code>
      <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => { navigator.clipboard.writeText(url); setCopied(true); toast.success("Copied"); setTimeout(() => setCopied(false), 1500); }}>
        {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
      </Button>
    </div>
  );
}

function ChannelsTab() {
  const channels = useStore((s) => s.channels);
  const toggle = useStore((s) => s.toggleChannel);
  const meta: Record<string, { icon: React.ComponentType<{ className?: string }>; desc: string }> = {
    whatsapp: { icon: MessageCircle, desc: "Send and receive WhatsApp messages, logged to the activity timeline." },
    viber: { icon: MessagesSquare, desc: "Viber Business messaging integration." },
    twilio_sms: { icon: Smartphone, desc: "SMS via Twilio — requires API key and sender ID." },
    smtp_email: { icon: Mail, desc: "Send transactional and conversational emails via SMTP." },
  };
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {channels.map((c) => {
        const M = meta[c.id];
        const Icon = M.icon;
        return (
          <Card key={c.id}>
            <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary"><Icon className="h-5 w-5" /></span>
                <div>
                  <CardTitle className="text-base">{c.name}</CardTitle>
                  <p className="mt-0.5 text-xs text-muted-foreground">{M.desc}</p>
                </div>
              </div>
              <StatusBadge tone={c.connected ? "success" : "neutral"} dot>{c.connected ? "Connected" : "Not connected"}</StatusBadge>
            </CardHeader>
            <CardContent>
              <Button size="sm" variant={c.connected ? "outline" : "default"} onClick={() => toggle(c.id)}>
                {c.connected ? "Disconnect" : "Connect"}
              </Button>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function FormBuilderTab() {
  const fields = ["Full name", "Email", "Phone", "Country interest", "Message"];
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader><CardTitle className="text-base">Form fields</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-2">
          {fields.map((f) => (
            <div key={f} className="flex items-center justify-between rounded-md border border-border p-2 text-sm">
              <span>{f}</span>
              <StatusBadge tone="success" dot>Active</StatusBadge>
            </div>
          ))}
          <Button size="sm" variant="outline" className="mt-2"><Plus className="h-4 w-4" /> Add field</Button>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-base">Preview & share</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="rounded-md border border-border bg-muted/30 p-4 space-y-3">
            {fields.map((f) => (
              <div key={f} className="grid gap-1"><Label className="text-xs">{f}</Label>{f === "Message" ? <Textarea rows={2} disabled /> : <Input disabled />}</div>
            ))}
            <Button className="w-full" disabled>Submit inquiry</Button>
          </div>
          <WebhookDisplay url="https://forms.migratecrm.app/f/abc123" />
        </CardContent>
      </Card>
    </div>
  );
}

function PipelineTab() {
  const pipeline = useStore((s) => s.pipeline);
  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Lead pipeline stages</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-2">
        {pipeline.map((s, i) => (
          <div key={s.id} className="flex items-center gap-3 rounded-md border border-border p-3">
            <span className="text-xs font-mono text-muted-foreground w-6">{i + 1}</span>
            <span className="h-3 w-3 rounded-full" style={{ background: s.color }} />
            <span className="flex-1 text-sm font-medium">{s.name}</span>
            {s.terminal === "won" && <StatusBadge tone="success">Converted</StatusBadge>}
            {s.terminal === "lost" && <StatusBadge tone="destructive">Lost</StatusBadge>}
          </div>
        ))}
        <p className="mt-2 text-xs text-muted-foreground">Full stage editing will be available once backend is connected.</p>
      </CardContent>
    </Card>
  );
}
