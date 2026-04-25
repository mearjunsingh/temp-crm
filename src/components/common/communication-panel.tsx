import { useState } from "react";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { MessageCircle, Mail, Phone, MessagesSquare, Send, Sparkles, User, Bot, History } from "lucide-react";
import { toast } from "sonner";
import type { ActivityChannel } from "@/lib/types";
import { cn } from "@/lib/utils";

export function CommunicationPanel({
  leadId,
  studentId,
  recipientName,
  phoneNumber,
  email,
}: {
  leadId?: string;
  studentId?: string;
  recipientName: string;
  phoneNumber: string;
  email: string;
}) {
  const addActivity = useStore((s) => s.addActivity);
  const team = useStore((s) => s.team);
  
  const [activeTab, setActiveTab] = useState<ActivityChannel | "ai">("whatsapp");
  const [msgBody, setMsgBody] = useState("");
  const [emailSubject, setEmailSubject] = useState(`Update for ${recipientName}`);
  const [emailBody, setEmailBody] = useState("");

  const logCommunication = (channel: ActivityChannel, body: string, subject?: string) => {
    addActivity({
      lead_id: leadId,
      student_id: studentId,
      channel,
      direction: "out",
      body,
      subject,
      author_id: team[0]?.id,
    });
  };

  const handleSend = () => {
    if (activeTab === "email") {
      if (!emailBody.trim()) return;
      logCommunication("email", emailBody, emailSubject);
      toast.success("Email sent");
      setEmailBody("");
    } else if (activeTab === "sms") {
      if (!msgBody.trim()) return;
      logCommunication("sms", msgBody);
      toast.success("SMS sent");
      setMsgBody("");
    } else if (activeTab === "whatsapp" || activeTab === "viber") {
      if (!msgBody.trim()) return;
      logCommunication(activeTab, msgBody);
      toast.success(`${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} message sent`);
      setMsgBody("");
    }
  };

  return (
    <Card className="overflow-hidden border-primary/20 shadow-lg">
      <CardHeader className="bg-muted/30 py-3">
        <CardTitle className="text-sm font-semibold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-primary" />
            Omnichannel Communicator
          </div>
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-primary/10 text-[10px] text-primary uppercase tracking-wider font-bold">
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            Live System
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
          <div className="border-b border-border bg-muted/10">
            <TabsList className="w-full justify-start rounded-none bg-transparent h-10 p-0 overflow-x-auto scrollbar-hide">
              <TabsTrigger value="whatsapp" className="data-[state=active]:bg-background data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-4 gap-2 text-xs">
                <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" /> WhatsApp
              </TabsTrigger>
              <TabsTrigger value="viber" className="data-[state=active]:bg-background data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-4 gap-2 text-xs">
                <MessagesSquare className="h-3.5 w-3.5 text-[#7360F2]" /> Viber
              </TabsTrigger>
              <TabsTrigger value="email" className="data-[state=active]:bg-background data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-4 gap-2 text-xs">
                <Mail className="h-3.5 w-3.5" /> Email
              </TabsTrigger>
              <TabsTrigger value="sms" className="data-[state=active]:bg-background data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-4 gap-2 text-xs">
                <Phone className="h-3.5 w-3.5" /> SMS
              </TabsTrigger>
              <TabsTrigger value="ai" className="data-[state=active]:bg-background data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-4 gap-2 text-xs ml-auto bg-primary/5">
                <Sparkles className="h-3.5 w-3.5 text-primary" /> AI Analyst
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="p-4 bg-background">
            <TabsContent value="email" className="mt-0 space-y-3">
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Subject</Label>
                <Input value={emailSubject} onChange={(e) => setEmailSubject(e.target.value)} className="h-8 text-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Message Body</Label>
                <Textarea 
                  placeholder="Type your email content..." 
                  rows={4} 
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  className="text-sm resize-none"
                />
              </div>
            </TabsContent>

            <TabsContent value="whatsapp" className="mt-0 space-y-3">
              <ChatPreview name={recipientName} channel="whatsapp" />
              <Textarea 
                placeholder="Type a WhatsApp message..." 
                rows={3} 
                value={msgBody}
                onChange={(e) => setMsgBody(e.target.value)}
                className="text-sm resize-none border-[#25D366]/30 focus-visible:ring-[#25D366]"
              />
            </TabsContent>

            <TabsContent value="viber" className="mt-0 space-y-3">
              <ChatPreview name={recipientName} channel="viber" />
              <Textarea 
                placeholder="Type a Viber message..." 
                rows={3} 
                value={msgBody}
                onChange={(e) => setMsgBody(e.target.value)}
                className="text-sm resize-none border-[#7360F2]/30 focus-visible:ring-[#7360F2]"
              />
            </TabsContent>

            <TabsContent value="sms" className="mt-0 space-y-3">
              <Textarea 
                placeholder="Type SMS message..." 
                rows={3} 
                value={msgBody}
                onChange={(e) => setMsgBody(e.target.value)}
                className="text-sm resize-none"
              />
            </TabsContent>

            <TabsContent value="ai" className="mt-0 space-y-4">
              <div className="rounded-lg bg-primary/5 p-4 border border-primary/10">
                <div className="flex items-center gap-2 mb-3">
                  <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                    <Bot className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <div className="text-xs font-bold">AI Intelligence</div>
                    <div className="text-[10px] text-muted-foreground italic">Analyzing lead behavior & intent...</div>
                  </div>
                </div>
                
                <div className="space-y-2 text-xs">
                  <div className="p-2 rounded bg-background border border-primary/5">
                    <span className="font-bold text-primary">Intent Analysis:</span> High probability of conversion. Interest in Australia is consistent across 3 sessions.
                  </div>
                  <div className="p-2 rounded bg-background border border-primary/5">
                    <span className="font-bold text-primary">Best Action:</span> Send a personalized quote for Nursing programs via WhatsApp.
                  </div>
                </div>
                
                <Button variant="outline" size="sm" className="w-full mt-4 h-8 text-[10px] font-bold uppercase tracking-wide gap-2 border-primary/20 hover:bg-primary/5">
                  <Sparkles className="h-3 w-3" /> Generate AI Proposal
                </Button>
              </div>
            </TabsContent>

            {activeTab !== "ai" && (
              <div className="mt-3 flex justify-end">
                <Button onClick={handleSend} className="gap-2 px-6 h-9 shadow-sm">
                  <Send className="h-3.5 w-3.5" />
                  {activeTab === "email" ? "Send Email" : `Send via ${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}`}
                </Button>
              </div>
            )}
          </div>
        </Tabs>
      </CardContent>
    </Card>
  );
}

function ChatPreview({ name, channel }: { name: string; channel: "whatsapp" | "viber" }) {
  const color = channel === "whatsapp" ? "#25D366" : "#7360F2";
  return (
    <div className="rounded-lg bg-muted/30 border border-border p-3 space-y-3">
      <div className="flex items-center gap-2">
        <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center">
          <User className="h-3.5 w-3.5 text-muted-foreground" />
        </div>
        <div className="text-[11px] font-bold">{name} <span className="text-[10px] font-normal text-muted-foreground">· online</span></div>
      </div>
      
      <div className="space-y-2">
        <div className="flex justify-start">
          <div className="rounded-2xl rounded-tl-none bg-background p-2 text-[11px] max-w-[80%] shadow-sm border border-border">
            Hello! I saw your inquiry about the University of Sydney. How can I help you?
          </div>
        </div>
        <div className="flex justify-end">
          <div className={cn("rounded-2xl rounded-tr-none p-2 text-[11px] max-w-[80%] text-white shadow-sm")} style={{ background: color }}>
            Hi! I'm interested in the Master of Nursing program. What are the requirements?
          </div>
        </div>
      </div>
    </div>
  );
}
