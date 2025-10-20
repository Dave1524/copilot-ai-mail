import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Mail, Star, Archive, Trash2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

// Mock data
const mockEmails = [
  {
    id: "1",
    sender: "Sarah Johnson",
    email: "sarah@company.com",
    subject: "Q4 Planning Meeting Follow-up",
    snippet: "Thanks for the productive meeting today. Here are the key action items we discussed...",
    time: "10:30 AM",
    priority: "high",
    isRead: false,
    aiSummary: "Meeting follow-up with 5 action items. Priority: Budget approval by Friday, team assignments due next week.",
  },
  {
    id: "2",
    sender: "Marketing Team",
    email: "marketing@company.com",
    subject: "New Campaign Launch - Review Required",
    snippet: "The new product launch campaign is ready for your review. Please check the attached materials...",
    time: "9:15 AM",
    priority: "high",
    isRead: false,
    aiSummary: "Campaign materials ready for review. Deadline: EOD tomorrow. Focus on messaging and budget allocation.",
  },
  {
    id: "3",
    sender: "John Smith",
    email: "john@partner.com",
    subject: "Partnership Proposal Discussion",
    snippet: "I'd love to schedule a call to discuss the partnership proposal we sent last week...",
    time: "Yesterday",
    priority: "medium",
    isRead: true,
    aiSummary: "Requesting follow-up call for partnership proposal. Flexible on timing, prefers this week.",
  },
  {
    id: "4",
    sender: "LinkedIn",
    email: "notifications@linkedin.com",
    subject: "Your post has 125 reactions",
    snippet: "Your recent post about AI in productivity is getting a lot of engagement...",
    time: "Yesterday",
    priority: "low",
    isRead: true,
    aiSummary: "Social media notification. No action required.",
  },
  {
    id: "5",
    sender: "Design Team",
    email: "design@company.com",
    subject: "Wireframes for Mobile App - Feedback Needed",
    snippet: "We've completed the initial wireframes for the mobile app redesign...",
    time: "2 days ago",
    priority: "medium",
    isRead: false,
    aiSummary: "Design review request. 3 key screens need feedback by Friday. Focus on navigation flow.",
  },
];

export default function Inbox() {
  const [selectedEmail, setSelectedEmail] = useState(mockEmails[0]);
  const [showAiSummary, setShowAiSummary] = useState(true);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "destructive";
      case "medium":
        return "default";
      case "low":
        return "secondary";
      default:
        return "default";
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inbox</h1>
          <p className="text-muted-foreground mt-2">Manage your emails with AI assistance</p>
        </div>

        <div className="grid gap-4 md:grid-cols-[400px_1fr]">
          {/* Email List */}
          <Card className="h-[calc(100vh-240px)]">
            <CardHeader>
              <CardTitle>Messages</CardTitle>
              <CardDescription>{mockEmails.length} emails</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[calc(100vh-340px)]">
                <div className="space-y-1 p-4 pt-0">
                  {mockEmails.map((email) => (
                    <div
                      key={email.id}
                      onClick={() => setSelectedEmail(email)}
                      className={cn(
                        "flex flex-col gap-2 rounded-lg p-3 cursor-pointer transition-colors",
                        selectedEmail.id === email.id
                          ? "bg-accent/20 border border-accent"
                          : "hover:bg-accent/5",
                        !email.isRead && "font-medium"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm">{email.sender}</span>
                        <span className="text-xs text-muted-foreground">{email.time}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm line-clamp-1">{email.subject}</span>
                        {!email.isRead && (
                          <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">{email.snippet}</p>
                      <div className="flex items-center gap-2">
                        <Badge variant={getPriorityColor(email.priority)} className="text-xs">
                          {email.priority}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Email Detail */}
          <Card className="h-[calc(100vh-240px)]">
            <CardHeader className="border-b">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-xl">{selectedEmail.subject}</CardTitle>
                  <CardDescription className="mt-2">
                    From: {selectedEmail.sender} &lt;{selectedEmail.email}&gt;
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon">
                    <Star className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon">
                    <Archive className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <ScrollArea className="h-[calc(100vh-440px)]">
                <div className="space-y-6">
                  {/* AI Summary */}
                  {showAiSummary && (
                    <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
                      <CardHeader>
                        <div className="flex items-center gap-2">
                          <Sparkles className="h-4 w-4 text-primary" />
                          <CardTitle className="text-sm">AI Summary</CardTitle>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-foreground/90">{selectedEmail.aiSummary}</p>
                      </CardContent>
                    </Card>
                  )}

                  {/* Email Content */}
                  <div className="space-y-4">
                    <p className="text-sm">{selectedEmail.snippet}</p>
                    <p className="text-sm text-muted-foreground">
                      This is a preview of the email content. In a production environment, this
                      would display the full email body with proper formatting and attachments.
                    </p>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex gap-2 pt-4 border-t">
                    <Button className="flex-1">
                      <Mail className="h-4 w-4 mr-2" />
                      Reply
                    </Button>
                    <Button variant="outline" className="flex-1">
                      <Sparkles className="h-4 w-4 mr-2" />
                      Generate AI Reply
                    </Button>
                  </div>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
