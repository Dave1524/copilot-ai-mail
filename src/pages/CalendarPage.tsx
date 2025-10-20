import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, MapPin, Users } from "lucide-react";

const mockEvents = [
  {
    id: "1",
    title: "Q4 Planning Meeting",
    start: "9:00 AM",
    end: "10:30 AM",
    date: "Today",
    location: "Conference Room A",
    attendees: ["Sarah Johnson", "Marketing Team", "Product Team"],
    type: "meeting",
  },
  {
    id: "2",
    title: "Partnership Call - Acme Corp",
    start: "2:00 PM",
    end: "3:00 PM",
    date: "Today",
    location: "Virtual (Zoom)",
    attendees: ["John Smith", "Legal Team"],
    type: "call",
  },
  {
    id: "3",
    title: "Design Review Session",
    start: "11:00 AM",
    end: "12:00 PM",
    date: "Tomorrow",
    location: "Design Studio",
    attendees: ["Design Team"],
    type: "review",
  },
  {
    id: "4",
    title: "Weekly Team Sync",
    start: "10:00 AM",
    end: "11:00 AM",
    date: "Friday",
    location: "Virtual (Meet)",
    attendees: ["Entire Team"],
    type: "meeting",
  },
  {
    id: "5",
    title: "Client Presentation",
    start: "3:00 PM",
    end: "4:30 PM",
    date: "Friday",
    location: "Client Office",
    attendees: ["Client Team", "Sales Team"],
    type: "presentation",
  },
];

export default function CalendarPage() {
  const getEventColor = (type: string) => {
    switch (type) {
      case "meeting":
        return "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-900";
      case "call":
        return "bg-green-500/10 text-green-700 dark:text-green-400 border-green-200 dark:border-green-900";
      case "review":
        return "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-900";
      case "presentation":
        return "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-900";
      default:
        return "bg-gray-500/10 text-gray-700 dark:text-gray-400 border-gray-200 dark:border-gray-900";
    }
  };

  const groupedEvents = mockEvents.reduce((acc, event) => {
    if (!acc[event.date]) {
      acc[event.date] = [];
    }
    acc[event.date].push(event);
    return acc;
  }, {} as Record<string, typeof mockEvents>);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Calendar</h1>
          <p className="text-muted-foreground mt-2">View and manage your upcoming events</p>
        </div>

        <div className="grid gap-6">
          {Object.entries(groupedEvents).map(([date, events]) => (
            <div key={date} className="space-y-3">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                {date}
              </h2>
              <div className="grid gap-3">
                {events.map((event) => (
                  <Card
                    key={event.id}
                    className={`transition-all hover:shadow-md border-l-4 ${getEventColor(event.type)}`}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg">{event.title}</CardTitle>
                          <CardDescription className="flex items-center gap-4 mt-2">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {event.start} - {event.end}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {event.location}
                            </span>
                          </CardDescription>
                        </div>
                        <Badge variant="outline" className="capitalize">
                          {event.type}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Users className="h-4 w-4" />
                        <span>{event.attendees.join(", ")}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>

        <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
          <CardHeader>
            <CardTitle>Calendar Integration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-foreground/80">
            <p>
              Connect your Google Calendar to automatically sync events and receive AI-powered
              scheduling suggestions.
            </p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Automatic conflict detection</li>
              <li>Smart meeting time suggestions based on email context</li>
              <li>Follow-up reminders for important events</li>
              <li>Integration with email action items</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
