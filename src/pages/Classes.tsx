import { useState } from "react";
import { Plus, Search, Filter, Users, Calendar as CalendarIcon, List, ChevronLeft, ChevronRight, ArrowLeft, MapPin, CheckCircle2, Clock, Laptop, History, Trash2 } from "lucide-react";
import { useStore } from "../store/useStore";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogClose } from "../components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, format, isSameMonth, isToday, addMonths, subMonths } from "date-fns";

export function Classes() {
  const { classes, clients, toggleAttendance, completeClass, deleteClass } = useStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"table" | "calendar">("table");
  const [showHistory, setShowHistory] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [calendarEventPopup, setCalendarEventPopup] = useState<string | null>(null);

  const filteredClasses = classes.filter(cls => 
    (showHistory ? cls.status === 'Completed' : cls.status !== 'Completed') &&
    (cls.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cls.class_type.toLowerCase().includes(searchTerm.toLowerCase()))
  ).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Calendar logic
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const formatTimeAMPM = (timeStr: string) => {
    if (!timeStr) return "";
    const [hours, minutes] = timeStr.split(':');
    let h = parseInt(hours, 10);
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    h = h ? h : 12; // the hour '0' should be '12'
    return `${h}:${minutes} ${ampm}`;
  };

  const selectedClass = classes.find(c => c.id === selectedClassId);

  if (selectedClassId && selectedClass) {
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-stone-800 tracking-tight">{selectedClass.name}</h1>
            <p className="text-stone-500 mt-1">Class Details & Attendance</p>
          </div>
          <div className="flex items-center gap-3">
            {selectedClass.status !== 'Completed' && (
              <Button 
                onClick={() => {
                  completeClass(selectedClass.id);
                  setSelectedClassId(null);
                }} 
                className="bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm"
              >
                <CheckCircle2 className="h-4 w-4 mr-2" /> Done
              </Button>
            )}
            <Button 
              onClick={() => {
                // Remove window.confirm since it's not allowed in AI studio. We'll use a local modal later or just delete it.
                // Reverting to custom modal or just delete. I will just call deleteClass directly for now since it's simple, or I can just delete directly.
                // Let's delete directly.
                deleteClass(selectedClass.id);
                setSelectedClassId(null);
              }} 
              className="bg-rose-500 hover:bg-rose-600 text-white shadow-sm"
            >
              <Trash2 className="h-4 w-4 mr-2" /> Delete
            </Button>
            <Button 
              onClick={() => setSelectedClassId(null)} 
              className="bg-stone-500 hover:bg-stone-600 text-white shadow-sm"
            >
              <ArrowLeft className="h-4 w-4 mr-2" /> Back
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-rose-50 p-5 rounded-2xl border border-rose-100 shadow-sm flex items-center gap-4">
            <div className="bg-white p-3 rounded-xl text-rose-600 shadow-sm shrink-0"><CalendarIcon className="h-6 w-6" /></div>
            <div><p className="text-sm text-rose-600/80 font-medium">Date</p><p className="font-bold text-rose-950">{selectedClass.date}</p></div>
          </div>
          <div className="bg-amber-50 p-5 rounded-2xl border border-amber-100 shadow-sm flex items-center gap-4">
            <div className="bg-white p-3 rounded-xl text-amber-600 shadow-sm shrink-0"><Clock className="h-6 w-6" /></div>
            <div><p className="text-sm text-amber-700/80 font-medium">Time</p><p className="font-bold text-amber-950">{formatTimeAMPM(selectedClass.time)}</p></div>
          </div>
          <div className="bg-indigo-50 p-5 rounded-2xl border border-indigo-100 shadow-sm flex items-center gap-4">
            <div className="bg-white p-3 rounded-xl text-indigo-600 shadow-sm shrink-0"><Laptop className="h-6 w-6" /></div>
            <div><p className="text-sm text-indigo-700/80 font-medium">Class Type</p><p className="font-bold text-indigo-950">{selectedClass.class_type}</p></div>
          </div>
          <div className="sm:col-span-2 lg:col-span-2 bg-sky-50 p-5 rounded-2xl border border-sky-100 shadow-sm flex items-start gap-4">
            <div className="bg-white p-3 rounded-xl text-sky-600 shadow-sm shrink-0"><MapPin className="h-6 w-6" /></div>
            <div><p className="text-sm text-sky-700/80 font-medium">Location</p><p className="font-bold text-sky-950 mt-1 leading-relaxed">{selectedClass.location || "-"}</p></div>
          </div>
          <div className="bg-emerald-50 p-5 rounded-2xl border border-emerald-100 shadow-sm flex items-center gap-4">
            <div className="bg-white p-3 rounded-xl text-emerald-600 shadow-sm shrink-0"><Users className="h-6 w-6" /></div>
            <div><p className="text-sm text-emerald-700/80 font-medium">Participants</p><p className="font-bold text-emerald-950">{selectedClass.participants}</p></div>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-stone-200/60 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-stone-100 flex justify-between items-center">
            <h3 className="text-lg font-bold text-stone-800">Participants List</h3>
          </div>
          <Table>
            <TableHeader className="bg-stone-50/50">
              <TableRow>
                <TableHead>Client Name</TableHead>
                <TableHead>Phone</TableHead>
                {selectedClass.questions?.map((q: string, idx: number) => (
                  <TableHead key={idx}>{q}</TableHead>
                ))}
                <TableHead className="text-right">Attendance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {selectedClass.participantList?.map((p: any) => {
                const client = clients.find((c: any) => c.id === p.clientId);
                if (!client) return null;
                return (
                  <TableRow key={p.clientId} className="hover:bg-stone-50/50">
                    <TableCell className="font-medium text-stone-900">{client.mother_name} {client.baby_name ? `& ${client.baby_name}` : ''}</TableCell>
                    <TableCell className="text-stone-600">{client.phone}</TableCell>
                    {selectedClass.questions?.map((q: string, idx: number) => (
                      <TableCell key={idx} className="text-stone-600">{p.answers?.[q] || "-"}</TableCell>
                    ))}
                    <TableCell className="text-right">
                      {selectedClass.status !== 'Completed' ? (
                        <Button 
                          variant={p.attended ? "default" : "outline"} 
                          size="sm"
                          className={p.attended ? "bg-emerald-500 hover:bg-emerald-600 text-white gap-2" : "text-stone-500 gap-2"}
                          onClick={() => toggleAttendance(selectedClass.id, p.clientId)}
                        >
                          {p.attended ? <><CheckCircle2 className="h-4 w-4" /> Attended</> : "Mark Attendance"}
                        </Button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-sm font-medium text-stone-500">
                          {p.attended ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <span className="h-4 w-4 inline-block rounded-full border border-stone-300"></span>}
                          {p.attended ? "Attended" : "Absent"}
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
              {(!selectedClass.participantList || selectedClass.participantList.length === 0) && (
                <TableRow>
                  <TableCell colSpan={3 + (selectedClass.questions?.length || 0)} className="h-24 text-center text-stone-500">No participants registered yet.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">
            {showHistory ? "Class History" : "Classes"}
          </h1>
          <p className="text-stone-500 mt-1">
            {showHistory ? "View completed group sessions and workshops." : "Manage group sessions and workshops."}
          </p>
        </div>
        <div className="flex items-center gap-3 self-start sm:self-auto">
          {viewMode === "table" && (
            <Button 
              variant={showHistory ? "default" : "outline"} 
              className={showHistory ? "bg-red-500 hover:bg-red-600 text-white gap-2 shadow-sm" : "text-stone-600 gap-2"}
              onClick={() => {
                setShowHistory(!showHistory);
                if (viewMode === "calendar") setViewMode("table");
              }}
            >
              {showHistory ? (
                <><ArrowLeft className="h-4 w-4" /> Back</>
              ) : (
                <><History className="h-4 w-4" /> History</>
              )}
            </Button>
          )}
          {viewMode === "table" && !showHistory && (
            <Button variant="outline" className="gap-2" onClick={() => setViewMode("calendar")}>
              <CalendarIcon className="h-4 w-4" /> Calendar View
            </Button>
          )}
          {viewMode === "calendar" && !showHistory && (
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
                placeholder="Search class name or type..." 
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
                  <TableHead>Class ID</TableHead>
                  <TableHead className="w-[250px]">Class Name</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Participants</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredClasses.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="h-24 text-center text-stone-500">
                      No classes found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredClasses.map((cls) => (
                    <TableRow key={cls.id} className="hover:bg-stone-50/50 transition-colors">
                      <TableCell className="font-mono text-xs text-stone-500">{cls.id}</TableCell>
                      <TableCell className="font-medium text-stone-900">{cls.name}</TableCell>
                      <TableCell className="text-stone-600">{cls.date}</TableCell>
                      <TableCell className="text-stone-600">{formatTimeAMPM(cls.time)}</TableCell>
                      <TableCell>
                        <Badge variant={cls.class_type === "Online" ? "secondary" : "default"}>
                          {cls.class_type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {cls.class_type === 'Physical' ? (
                          <div className="flex items-center gap-1.5 text-stone-600">
                            <MapPin className="h-4 w-4 text-stone-400" />
                            <span className="truncate max-w-[150px]" title={cls.location}>{cls.location || "-"}</span>
                          </div>
                        ) : (
                          <span className="text-stone-400">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 text-stone-600">
                          <Users className="h-4 w-4 text-stone-400" />
                          <span className="font-medium">{cls.participants}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" className="text-rose-600 hover:text-rose-700 hover:bg-rose-50" onClick={() => setSelectedClassId(cls.id)}>
                          View details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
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
              const dayClasses = classes.filter(c => c.date === dateStr && c.status !== 'Completed');
              
              return (
                <div 
                  key={day.toString()} 
                  className={`border-b border-r border-stone-100 p-2 transition-colors hover:bg-stone-50/50 ${!isSameMonth(day, monthStart) ? 'bg-stone-50/30 text-stone-400' : ''} ${idx % 7 === 6 ? 'border-r-0' : ''}`}
                >
                  <div className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full mb-1 ${isToday(day) ? 'bg-rose-500 text-white' : 'text-stone-700'}`}>
                    {format(day, 'd')}
                  </div>
                  <div className="space-y-1">
                    {dayClasses.map(cls => (
                      <div 
                        key={cls.id} 
                        className="text-xs p-1.5 rounded-md bg-sky-50 text-sky-700 border border-sky-100 truncate cursor-pointer hover:bg-sky-100 transition-colors" 
                        title={`${formatTimeAMPM(cls.time)} - ${cls.name}`}
                        onClick={() => setCalendarEventPopup(cls.id)}
                      >
                        <span className="font-semibold">{formatTimeAMPM(cls.time)}</span> {cls.name}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Calendar Event Pop-up */}
      <Dialog open={!!calendarEventPopup} onOpenChange={(open) => !open && setCalendarEventPopup(null)}>
        <DialogContent className="sm:max-w-md p-6">
          {(() => {
            const popupClass = classes.find(c => c.id === calendarEventPopup);
            if (!popupClass) return null;
            return (
              <>
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold text-stone-800">{popupClass.name}</DialogTitle>
                  <DialogDescription>
                    Complete program details for this event.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-rose-50 p-2 rounded-xl text-rose-600"><CalendarIcon className="h-5 w-5" /></div>
                    <div>
                      <p className="text-xs text-stone-500 font-medium">Date</p>
                      <p className="font-semibold text-stone-800">{popupClass.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="bg-amber-50 p-2 rounded-xl text-amber-600"><Clock className="h-5 w-5" /></div>
                    <div>
                      <p className="text-xs text-stone-500 font-medium">Time</p>
                      <p className="font-semibold text-stone-800">{formatTimeAMPM(popupClass.time)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="bg-indigo-50 p-2 rounded-xl text-indigo-600"><Laptop className="h-5 w-5" /></div>
                    <div>
                      <p className="text-xs text-stone-500 font-medium">Type</p>
                      <p className="font-semibold text-stone-800">{popupClass.class_type}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="bg-sky-50 p-2 rounded-xl text-sky-600"><MapPin className="h-5 w-5" /></div>
                    <div>
                      <p className="text-xs text-stone-500 font-medium">Location</p>
                      <p className="font-semibold text-stone-800 leading-snug">{popupClass.location || "Not specified"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="bg-emerald-50 p-2 rounded-xl text-emerald-600"><Users className="h-5 w-5" /></div>
                    <div>
                      <p className="text-xs text-stone-500 font-medium">Registered Participants</p>
                      <p className="font-semibold text-stone-800">{popupClass.participants} Client(s)</p>
                    </div>
                  </div>
                  {popupClass.notes && (
                    <div className="mt-4 pt-4 border-t border-stone-100">
                      <p className="text-xs text-stone-500 font-medium mb-1">Additional Notes</p>
                      <p className="text-sm text-stone-700 whitespace-pre-wrap">{popupClass.notes}</p>
                    </div>
                  )}
                </div>
                <DialogClose />
              </>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}
