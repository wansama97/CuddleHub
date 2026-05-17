import { useState } from "react";
import { Plus, Search, Filter, MessageCircle, Calendar as CalendarIcon, List, ChevronLeft, ChevronRight, ArrowLeft } from "lucide-react";
import { useStore } from "../store/useStore";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, format, isSameMonth, isToday, addMonths, subMonths } from "date-fns";

export function Sessions() {
  const { sessions, clients } = useStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"table" | "calendar">("table");
  const [currentMonth, setCurrentMonth] = useState(new Date());
  
  const today = new Date().toISOString().split('T')[0];

  const filteredSessions = sessions.filter(session => {
    const client = clients.find(c => c.id === session.client_id);
    const searchString = `${client?.parent_name || client?.mother_name} ${client?.baby_name} ${session.type}`.toLowerCase();
    return searchString.includes(searchTerm.toLowerCase());
  }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const handleWhatsApp = (phone: string, message: string) => {
    const encodedMessage = encodeURIComponent(message || "Hi ibu 😊 ini reminder untuk sesi CuddleHub anda. Jumpa nanti ya ❤️");
    window.open(`https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${encodedMessage}`, '_blank');
  };

  // Calendar logic
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const formatTimeAMPM = (timeString: string) => {
    if (!timeString) return "";
    const [hours, minutes] = timeString.split(':');
    const h = parseInt(hours, 10);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const formattedHours = h % 12 || 12;
    return `${formattedHours}:${minutes} ${ampm}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">Sessions</h1>
          <p className="text-stone-500 mt-1">Manage all scheduled consultations and appointments.</p>
        </div>
        <div className="flex items-center gap-3 self-start sm:self-auto">
          {viewMode === "table" && (
            <Button variant="outline" className="gap-2" onClick={() => setViewMode("calendar")}>
              <CalendarIcon className="h-4 w-4" /> Calendar View
            </Button>
          )}
          {viewMode === "calendar" && (
            <Button className="gap-2 bg-rose-500 hover:bg-rose-600 text-white" onClick={() => setViewMode("table")}>
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
          )}
        </div>
      </div>

      {viewMode === "table" ? (
        <>
          <div className="flex flex-col sm:flex-row items-center gap-4 bg-white p-4 rounded-2xl border border-stone-100 shadow-sm">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
              <Input 
                placeholder="Search by client name or session type..." 
                className="pl-9 bg-stone-50 border-transparent focus-visible:bg-white"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button variant="outline" className="gap-2 w-full sm:w-auto">
              <Filter className="h-4 w-4" /> Filter
            </Button>
          </div>

          <div className="rounded-2xl border border-stone-100 bg-white shadow-sm overflow-hidden">
            <Table>
              <TableHeader className="bg-stone-50/50">
                <TableRow>
                  <TableHead className="w-[200px]">Client Name</TableHead>
                  <TableHead>Session No.</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Reminder Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSessions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="h-24 text-center text-stone-500">
                      No sessions found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSessions.map((session) => {
                    const client = clients.find(c => c.id === session.client_id);
                    const isToday = session.date === today;

                    const clientSessions = sessions.filter(s => s.client_id === session.client_id).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
                    const sessionIndex = clientSessions.findIndex(s => s.id === session.id) + 1;
                    const totalSessions = clientSessions.length;

                    return (
                      <TableRow 
                        key={session.id} 
                        className={isToday ? "bg-rose-50/30 hover:bg-rose-50/50" : "hover:bg-stone-50/50"}
                      >
                        <TableCell className="font-medium text-stone-900">
                          {client?.parent_name || client?.mother_name} & {client?.baby_name}
                          {isToday && <span className="ml-2 inline-flex items-center rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-medium text-rose-800">Today</span>}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-stone-50 text-stone-600 font-medium whitespace-nowrap">
                            Session {sessionIndex} / {totalSessions}
                          </Badge>
                        </TableCell>
                        <TableCell className={isToday ? "font-medium text-rose-700" : "text-stone-600"}>{session.date}</TableCell>
                        <TableCell className="text-stone-600">{formatTimeAMPM(session.time)}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="bg-stone-100 text-stone-700 font-medium">
                            {session.type}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={session.status === "Completed" ? "success" : "default"}>
                            {session.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {session.reminder_enabled ? (
                            <Badge variant={session.reminder_status === "Sent" ? "success" : "warning"}>
                              {session.reminder_status}
                            </Badge>
                          ) : (
                            <span className="text-stone-400 text-sm italic">Disabled</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {session.reminder_enabled && session.reminder_status === "Pending" && (
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 gap-2"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (client) handleWhatsApp(client.phone, session.reminder_note);
                              }}
                            >
                              <MessageCircle className="h-4 w-4" /> Send Reminder
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </>
      ) : (
        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden flex flex-col">
          <div className="flex items-center justify-between p-4 border-b border-stone-100">
            <h2 className="text-lg font-semibold text-stone-800">{format(currentMonth, "MMMM yyyy")}</h2>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={prevMonth}><ChevronLeft className="h-4 w-4" /></Button>
              <Button variant="outline" onClick={() => setCurrentMonth(new Date())}>Today</Button>
              <Button variant="outline" size="icon" onClick={nextMonth}><ChevronRight className="h-4 w-4" /></Button>
            </div>
          </div>
          <div className="grid grid-cols-7 border-b border-stone-100 bg-stone-50/50">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="py-2 text-center text-sm font-medium text-stone-500">{day}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 auto-rows-[minmax(120px,auto)]">
            {days.map((day, idx) => {
              const dateStr = format(day, 'yyyy-MM-dd');
              const daySessions = sessions.filter(s => s.date === dateStr);
              
              return (
                <div 
                  key={day.toString()} 
                  className={`border-b border-r border-stone-100 p-2 transition-colors hover:bg-stone-50/50 ${!isSameMonth(day, monthStart) ? 'bg-stone-50/30 text-stone-400' : ''} ${idx % 7 === 6 ? 'border-r-0' : ''}`}
                >
                  <div className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full mb-1 ${isToday(day) ? 'bg-rose-500 text-white' : 'text-stone-700'}`}>
                    {format(day, 'd')}
                  </div>
                  <div className="space-y-1">
                    {daySessions.map(session => {
                      const client = clients.find(c => c.id === session.client_id);
                      return (
                        <div key={session.id} className="text-xs p-1.5 rounded-md bg-rose-50 text-rose-700 border border-rose-100 truncate" title={`${formatTimeAMPM(session.time)} - ${client?.parent_name || client?.mother_name}`}>
                          <span className="font-semibold">{formatTimeAMPM(session.time)}</span> {client?.parent_name || client?.mother_name}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
