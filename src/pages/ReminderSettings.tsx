import { useState, useEffect } from "react";
import { Plus, Search, Filter, MessageCircle, Bell, Calendar, Clock, AlertCircle, CheckCircle2, MoreHorizontal, Save } from "lucide-react";
import { useStore } from "../store/useStore";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { Switch } from "../components/ui/switch";
import { Textarea } from "../components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";

export function ReminderSettings() {
  const { reminders, clients, sessions, reminderSettings, updateReminderSettings } = useStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [activeTab, setActiveTab] = useState<"session" | "class" | "followUp">("session");
  
  // Local state for settings to allow editing before saving
  const [localSettings, setLocalSettings] = useState(reminderSettings);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    setLocalSettings(reminderSettings);
    setIsDirty(false);
  }, [reminderSettings]);

  const handleSettingChange = (key: string, value: any) => {
    setLocalSettings(prev => ({ ...prev, [key]: value }));
    setIsDirty(true);
  };

  const handleTemplateChange = (type: 'session' | 'class' | 'followUp', value: string) => {
    setLocalSettings(prev => ({
      ...prev,
      templates: { ...prev.templates, [type]: value }
    }));
    setIsDirty(true);
  };

  const saveSettings = () => {
    updateReminderSettings(localSettings);
    setIsDirty(false);
  };

  const today = new Date().toISOString().split('T')[0];

  // Quick Overview Stats
  const todayReminders = reminders.filter(r => r.reminder_date === today);
  const upcomingReminders = reminders.filter(r => r.reminder_date > today && r.status === "Pending");
  const overdueReminders = reminders.filter(r => r.reminder_date < today && r.status === "Pending");

  const filteredReminders = reminders.filter(reminder => {
    const client = clients.find(c => c.id === reminder.client_id);
    const searchString = `${client?.parent_name || client?.mother_name} ${client?.baby_name} ${reminder.message}`.toLowerCase();
    const matchesSearch = searchString.includes(searchTerm.toLowerCase());
    
    let matchesStatus = true;
    if (statusFilter !== "All") {
      if (statusFilter === "Overdue") {
        matchesStatus = reminder.reminder_date < today && reminder.status === "Pending";
      } else {
        matchesStatus = reminder.status === statusFilter;
      }
    }
    
    return matchesSearch && matchesStatus;
  }).sort((a, b) => new Date(a.reminder_date).getTime() - new Date(b.reminder_date).getTime());

  const handleWhatsApp = (phone: string, message: string) => {
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${encodedMessage}`, '_blank');
  };

  const getStatusBadge = (status: string, date: string) => {
    if (status === "Sent") return <Badge variant="success">Sent</Badge>;
    if (status === "Cancelled") return <Badge variant="secondary">Cancelled</Badge>;
    if (date < today && status === "Pending") return <Badge variant="danger">Missed</Badge>;
    if (date === today && status === "Pending") return <Badge variant="warning">Pending</Badge>;
    return <Badge variant="info">Scheduled</Badge>;
  };

  return (
    <div className="space-y-8 pb-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900">Reminder Settings</h1>
        <p className="text-stone-500 mt-1">Manage automated messages, default timings, and track all reminders.</p>
      </div>

      {/* 3. Quick Overview */}
      <section>
        <h2 className="text-lg font-semibold text-stone-800 mb-4">Quick Overview</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="bg-rose-50 border-rose-100 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-rose-800">Today's Reminders</CardTitle>
              <Bell className="h-4 w-4 text-rose-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-rose-900">{todayReminders.length}</div>
            </CardContent>
          </Card>
          <Card className="bg-sky-50 border-sky-100 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-sky-800">Upcoming Reminders</CardTitle>
              <Calendar className="h-4 w-4 text-sky-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-sky-900">{upcomingReminders.length}</div>
            </CardContent>
          </Card>
          <Card className="bg-red-50 border-red-100 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-red-800">Overdue / Missed</CardTitle>
              <AlertCircle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-900">{overdueReminders.length}</div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 1. Default Settings */}
      <section className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-stone-800">Default Settings</h2>
            <p className="text-sm text-stone-500">Configure how and when reminders are sent automatically.</p>
          </div>
          {isDirty && (
            <Button onClick={saveSettings} className="gap-2 bg-rose-500 hover:bg-rose-600 text-white">
              <Save className="h-4 w-4" /> Save Changes
            </Button>
          )}
        </div>
        
        <div className="p-6 grid gap-8 md:grid-cols-2">
          {/* Controls */}
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 rounded-xl border border-stone-100 bg-stone-50/50">
              <div className="space-y-0.5">
                <h3 className="font-medium text-stone-900">Enable Reminders by Default</h3>
                <p className="text-sm text-stone-500">Auto-create reminders for new sessions</p>
              </div>
              <Switch 
                checked={localSettings.enabledByDefault} 
                onCheckedChange={(checked) => handleSettingChange('enabledByDefault', checked)} 
              />
            </div>

            <div className="space-y-3">
              <h3 className="font-medium text-stone-900">Default Reminder Time</h3>
              <p className="text-sm text-stone-500">When should the reminder be sent before the session?</p>
              <div className="grid grid-cols-2 gap-2">
                {['1h', '3h', '24h', 'custom'].map((time) => (
                  <Button 
                    key={time}
                    type="button"
                    variant={localSettings.defaultTime === time ? "default" : "outline"}
                    className={localSettings.defaultTime === time ? "bg-stone-900 text-white" : "text-stone-600"}
                    onClick={() => handleSettingChange('defaultTime', time)}
                  >
                    {time === '1h' ? '1 Hour Before' : 
                     time === '3h' ? '3 Hours Before' : 
                     time === '24h' ? '24 Hours Before' : 'Custom'}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Templates */}
          <div className="space-y-3">
            <h3 className="font-medium text-stone-900">Message Templates</h3>
            <p className="text-sm text-stone-500">Customize the default text for different types of reminders.</p>
            
            <Tabs className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-4">
                <TabsTrigger 
                  active={activeTab === "session"} 
                  onClick={() => setActiveTab("session")}
                >
                  Session
                </TabsTrigger>
                <TabsTrigger 
                  active={activeTab === "class"} 
                  onClick={() => setActiveTab("class")}
                >
                  Class
                </TabsTrigger>
                <TabsTrigger 
                  active={activeTab === "followUp"} 
                  onClick={() => setActiveTab("followUp")}
                >
                  Follow-up
                </TabsTrigger>
              </TabsList>
              
              <TabsContent active={activeTab === "session"} className="space-y-2">
                <Textarea 
                  value={localSettings.templates.session}
                  onChange={(e) => handleTemplateChange('session', e.target.value)}
                  className="min-h-[120px] resize-none"
                  placeholder="Enter session reminder template..."
                />
                <p className="text-xs text-stone-500 text-right">Variables like [Client Name] will be added in the future.</p>
              </TabsContent>
              
              <TabsContent active={activeTab === "class"} className="space-y-2">
                <Textarea 
                  value={localSettings.templates.class}
                  onChange={(e) => handleTemplateChange('class', e.target.value)}
                  className="min-h-[120px] resize-none"
                  placeholder="Enter class reminder template..."
                />
              </TabsContent>
              
              <TabsContent active={activeTab === "followUp"} className="space-y-2">
                <Textarea 
                  value={localSettings.templates.followUp}
                  onChange={(e) => handleTemplateChange('followUp', e.target.value)}
                  className="min-h-[120px] resize-none"
                  placeholder="Enter follow-up template..."
                />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </section>

      {/* 2. Reminder List */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-stone-800">Reminder Tracking</h2>
          <div className="flex items-center gap-3">
            <div className="flex bg-stone-100 p-1 rounded-lg">
              {['All', 'Pending', 'Sent', 'Overdue'].map(status => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                    statusFilter === status 
                      ? 'bg-white text-stone-900 shadow-sm' 
                      : 'text-stone-500 hover:text-stone-700'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 bg-white p-4 rounded-2xl border border-stone-100 shadow-sm">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
            <Input 
              placeholder="Search by client name or message..." 
              className="pl-9 bg-stone-50 border-transparent focus-visible:bg-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" className="gap-2 w-full sm:w-auto">
            <Filter className="h-4 w-4" /> More Filters
          </Button>
        </div>

        <div className="rounded-2xl border border-stone-100 bg-white shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-stone-50/50">
              <TableRow>
                <TableHead className="w-[200px]">Client Name</TableHead>
                <TableHead>Session</TableHead>
                <TableHead>Reminder Date & Time</TableHead>
                <TableHead>Message Preview</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReminders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-stone-500">
                    No reminders found matching your filters.
                  </TableCell>
                </TableRow>
              ) : (
                filteredReminders.map((reminder) => {
                  const client = clients.find(c => c.id === reminder.client_id);
                  const session = sessions.find(s => s.id === reminder.session_id);
                  const isToday = reminder.reminder_date === today;
                  const isOverdue = reminder.reminder_date < today && reminder.status === "Pending";

                  return (
                    <TableRow 
                      key={reminder.id} 
                      className={
                        isOverdue ? "bg-red-50/30 hover:bg-red-50/50" : 
                        isToday ? "bg-rose-50/30 hover:bg-rose-50/50" : 
                        "hover:bg-stone-50/50"
                      }
                    >
                      <TableCell className="font-medium text-stone-900">
                        {client?.parent_name || client?.mother_name} & {client?.baby_name}
                      </TableCell>
                      <TableCell className="text-stone-600">
                        <div className="text-sm font-medium">{session?.type || "General"}</div>
                        <div className="text-xs text-stone-500">{session?.date}</div>
                      </TableCell>
                      <TableCell className={isToday || isOverdue ? "font-medium text-stone-900" : "text-stone-600"}>
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-stone-400" />
                          {reminder.reminder_date} • {reminder.reminder_time}
                        </div>
                      </TableCell>
                      <TableCell className="text-stone-600 max-w-[250px] truncate" title={reminder.message}>
                        {reminder.message}
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(reminder.status, reminder.reminder_date)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end items-center gap-2">
                          {reminder.status === "Pending" && (
                            <>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 gap-1.5 px-2"
                                onClick={() => client && handleWhatsApp(client.phone, reminder.message)}
                              >
                                <MessageCircle className="h-4 w-4" /> Send Now
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-stone-400 hover:text-stone-900">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                          {reminder.status === "Sent" && (
                            <span className="inline-flex items-center gap-1 text-sm text-emerald-600 font-medium px-2">
                              <CheckCircle2 className="h-4 w-4" /> Sent
                            </span>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </section>
    </div>
  );
}
