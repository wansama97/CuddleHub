import React from "react";
import { Users, Calendar, Clock, MessageCircle, BellRing } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { useStore } from "../store/useStore";
import { Badge } from "../components/ui/badge";
import { ServiceRanking } from "../components/dashboard/ServiceRanking";

export function Dashboard() {
  const { clients, sessions, followUps, reminders, classes, user } = useStore();

  const getGreeting = () => {
    const options = { timeZone: 'Asia/Kuala_Lumpur', hour: 'numeric', hour12: false } as const;
    const hourStr = new Intl.DateTimeFormat('en-US', options).format(new Date());
    const hour = parseInt(hourStr, 10) % 24;

    if (hour >= 5 && hour < 12) return "Good morning";
    if (hour >= 12 && hour < 17) return "Good afternoon";
    if (hour >= 17 && hour < 20) return "Good evening";
    return "Good night";
  };

  const today = new Date().toISOString().split('T')[0];

  const activeClients = clients.filter(c => c.status === "Active").length;
  const sessionsToday = sessions.filter(s => s.date === today).length;
  const upcomingSessions = sessions.filter(s => s.date > today).length;
  const followUpsToday = followUps.filter(f => f.followup_date === today).length;
  const pendingReminders = reminders.filter(r => r.status === "Pending").length;

  const todaysSessionsList = sessions.filter(s => s.date === today);
  
  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-stone-900 capitalize">{getGreeting()}, {displayName}</h1>
          <p className="text-stone-500 mt-1">Here's what's happening at CuddleHub today.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
        <Card className="bg-rose-50 border-rose-100 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-rose-800">Active Clients</CardTitle>
            <Users className="h-4 w-4 text-rose-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-rose-900">{activeClients}</div>
          </CardContent>
        </Card>
        <Card className="bg-sky-50 border-sky-100 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-sky-800">Sessions Today</CardTitle>
            <Calendar className="h-4 w-4 text-sky-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-sky-900">{sessionsToday}</div>
          </CardContent>
        </Card>
        <Card className="bg-emerald-50 border-emerald-100 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-emerald-800">Upcoming Sessions</CardTitle>
            <Clock className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-900">{upcomingSessions}</div>
          </CardContent>
        </Card>
        <Card className="bg-amber-50 border-amber-100 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-amber-800">Follow-Up Today</CardTitle>
            <MessageCircle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-900">{followUpsToday}</div>
          </CardContent>
        </Card>
        <Card className="bg-purple-50 border-purple-100 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-800">Pending Reminders</CardTitle>
            <BellRing className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-900">{pendingReminders}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Today's Sessions</CardTitle>
              <p className="text-sm text-stone-500 mt-1">You have {sessionsToday} sessions scheduled for today.</p>
            </div>
            <Button variant="ghost" size="sm" className="text-rose-600 hover:text-rose-700 hover:bg-rose-50">View all</Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {todaysSessionsList.length === 0 ? (
                <div className="text-center py-8 text-stone-500">No sessions scheduled for today.</div>
              ) : (
                todaysSessionsList.map((session) => {
                  const client = clients.find(c => c.id === session.client_id);
                  return (
                    <div key={session.id} className="flex items-center justify-between p-4 rounded-xl border border-stone-100 bg-stone-50/50">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 font-medium">
                          {session.time}
                        </div>
                        <div>
                          <p className="font-medium text-stone-900">{client?.mother_name} & Baby {client?.baby_name}</p>
                          <p className="text-sm text-stone-500">{session.type}</p>
                        </div>
                      </div>
                      <Badge variant={session.status === "Completed" ? "success" : "default"}>
                        {session.status}
                      </Badge>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Action Items</CardTitle>
              <p className="text-sm text-stone-500 mt-1">Tasks needing your attention.</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-3 rounded-xl bg-amber-50/50 border border-amber-100">
                  <BellRing className="h-5 w-5 text-amber-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-amber-900">{pendingReminders} Reminders to send</p>
                    <p className="text-xs text-amber-700 mt-1">Review and send pending WhatsApp reminders for upcoming sessions.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-xl bg-blue-50/50 border border-blue-100">
                  <MessageCircle className="h-5 w-5 text-blue-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-900">{followUpsToday} Follow-ups due</p>
                    <p className="text-xs text-blue-700 mt-1">Check in with clients on their progress today.</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Upcoming Classes / Events</CardTitle>
              <p className="text-sm text-stone-500 mt-1">Scheduled group events.</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                 {classes.filter(c => c.status !== 'Completed').length === 0 ? (
                    <div className="text-sm text-stone-500 text-center py-4">No upcoming classes.</div>
                 ) : (
                    classes.filter(c => c.status !== 'Completed').slice(0, 3).map((cls, idx) => {
                      const colors = [
                        "bg-rose-50/80 border-rose-100 text-rose-950",
                        "bg-indigo-50/80 border-indigo-100 text-indigo-950",
                        "bg-emerald-50/80 border-emerald-100 text-emerald-950"
                      ];
                      const badgeColors = [
                        "text-rose-700 bg-rose-100/50 border-rose-200",
                        "text-indigo-700 bg-indigo-100/50 border-indigo-200",
                        "text-emerald-700 bg-emerald-100/50 border-emerald-200"
                      ];
                      const textColors = [
                        "text-rose-600/90",
                        "text-indigo-600/90",
                        "text-emerald-600/90"
                      ];
                      const detailColors = [
                        "text-rose-700 font-medium",
                        "text-indigo-700 font-medium",
                        "text-emerald-700 font-medium"
                      ];

                      return (
                        <div key={cls.id} className={`flex flex-col p-3 rounded-xl border ${colors[idx % colors.length]}`}>
                          <div className="flex justify-between items-start mb-1 gap-2">
                            <p className="text-sm font-semibold leading-tight">{cls.name}</p>
                            <Badge variant="outline" className={`text-[10px] h-5 whitespace-nowrap ${badgeColors[idx % badgeColors.length]}`}>{cls.class_type}</Badge>
                          </div>
                          <p className={`text-xs ${textColors[idx % textColors.length]}`}>{cls.date} at {cls.time}</p>
                          <p className={`text-xs mt-1.5 ${detailColors[idx % detailColors.length]}`}>{cls.participants || 0} Clients registered</p>
                        </div>
                      );
                    })
                 )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <div className="grid gap-6 grid-cols-1">
        <ServiceRanking />
      </div>
    </div>
  );
}
