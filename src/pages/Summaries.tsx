import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, TrendingUp, Mail } from "lucide-react";

const mockSummaries = [
  {
    id: "1",
    title: "Team Collaboration & Planning",
    emailCount: 8,
    sentiment: "positive",
    keyPoints: [
      "Q4 planning meeting scheduled for Friday",
      "Budget approval required by end of week",
      "Team assignments for new project finalized",
      "Marketing campaign review deadline: Tomorrow EOD",
    ],
    timeframe: "Last 24 hours",
  },
  {
    id: "2",
    title: "Partnership & Business Development",
    emailCount: 5,
    sentiment: "neutral",
    keyPoints: [
      "New partnership proposal under review",
      "Follow-up call requested for this week",
      "Contract terms discussion pending",
      "Legal review in progress",
    ],
    timeframe: "Last 2 days",
  },
  {
    id: "3",
    title: "Product & Design Updates",
    emailCount: 12,
    sentiment: "positive",
    keyPoints: [
      "Mobile app wireframes ready for feedback",
      "User testing results show 85% satisfaction",
      "Design system updates approved",
      "Next sprint planning: Focus on accessibility",
    ],
    timeframe: "This week",
  },
  {
    id: "4",
    title: "Customer Support & Feedback",
    emailCount: 6,
    sentiment: "mixed",
    keyPoints: [
      "3 critical issues resolved",
      "Feature requests: Dark mode, export functionality",
      "Average response time improved by 20%",
      "Customer satisfaction rating: 4.2/5",
    ],
    timeframe: "This week",
  },
];

export default function Summaries() {
  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case "positive":
        return "bg-green-500/10 text-green-700 dark:text-green-400";
      case "negative":
        return "bg-red-500/10 text-red-700 dark:text-red-400";
      default:
        return "bg-blue-500/10 text-blue-700 dark:text-blue-400";
    }
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case "positive":
        return <TrendingUp className="h-3 w-3" />;
      default:
        return <Mail className="h-3 w-3" />;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Summaries</h1>
          <p className="text-muted-foreground mt-2">
            Intelligent summaries of your email conversations
          </p>
        </div>

        <div className="grid gap-4">
          {mockSummaries.map((summary) => (
            <Card key={summary.id} className="transition-all hover:shadow-md">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="h-5 w-5 text-primary" />
                      <CardTitle>{summary.title}</CardTitle>
                    </div>
                    <CardDescription className="flex items-center gap-4">
                      <span>{summary.emailCount} emails analyzed</span>
                      <span>•</span>
                      <span>{summary.timeframe}</span>
                    </CardDescription>
                  </div>
                  <Badge className={getSentimentColor(summary.sentiment)}>
                    {getSentimentIcon(summary.sentiment)}
                    <span className="ml-1 capitalize">{summary.sentiment}</span>
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold mb-3">Key Points:</h4>
                  <ul className="space-y-2">
                    {summary.keyPoints.map((point, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <div className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                        <span className="text-foreground/80">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              How AI Summaries Work
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-foreground/80">
            <p>
              Autopilot AI automatically analyzes your email conversations and groups them by topic,
              extracting key information and action items.
            </p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Identifies patterns and relationships between emails</li>
              <li>Extracts actionable items and deadlines</li>
              <li>Analyzes sentiment to prioritize urgent matters</li>
              <li>Updates in real-time as new emails arrive</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
