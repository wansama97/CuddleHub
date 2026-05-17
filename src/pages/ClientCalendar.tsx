import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, ArrowLeft, Plus, Loader2 } from "lucide-react";
import { useStore } from "../store/useStore";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, format, isSameMonth, isToday, addMonths, subMonths } from "date-fns";

export function ClientCalendar() {
  const { clients } = useStore();
  const navigate = useNavigate();
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Calendar logic
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Button 
              variant="ghost" 
              size="sm" 
              className="p-0 h-auto hover:bg-transparent text-stone-500 hover:text-stone-900"
              onClick={() => navigate("/clients")}
            >
              <ArrowLeft className="h-4 w-4 mr-1" /> Back to List
            </Button>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">Client Calendar</h1>
          <p className="text-stone-500 mt-1">View all clients by their expected delivery dates (EDD).</p>
        </div>
        
        <div className="flex items-center gap-3 self-start sm:self-auto">
          <Button className="gap-2 bg-rose-500 hover:bg-rose-600 text-white rounded-xl shadow-sm transition-all hover:shadow-md" onClick={() => navigate('/registration')}>
            <Plus className="h-4 w-4" /> Add Client
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-stone-100">
          <h2 className="text-lg font-semibold text-stone-800">{format(currentMonth, "MMMM yyyy")}</h2>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={prevMonth} className="rounded-lg"><ChevronLeft className="h-4 w-4" /></Button>
            <Button variant="outline" onClick={() => setCurrentMonth(new Date())} className="rounded-lg">Today</Button>
            <Button variant="outline" size="icon" onClick={nextMonth} className="rounded-lg"><ChevronRight className="h-4 w-4" /></Button>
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
            const dayClients = clients.filter(c => c.edd_date === dateStr);
            
            return (
              <div 
                key={day.toString()} 
                className={`border-b border-r border-stone-100 p-2 transition-colors hover:bg-stone-50/50 ${!isSameMonth(day, monthStart) ? 'bg-stone-50/30 text-stone-400' : ''} ${idx % 7 === 6 ? 'border-r-0' : ''}`}
              >
                <div className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full mb-1 ${isToday(day) ? 'bg-rose-500 text-white' : 'text-stone-700'}`}>
                  {format(day, 'd')}
                </div>
                <div className="space-y-1">
                  {dayClients.map(client => (
                    <div 
                      key={client.id} 
                      className="text-[10px] p-1 rounded bg-rose-50 text-rose-700 border border-rose-100 truncate cursor-pointer hover:bg-rose-100"
                      onClick={() => navigate(`/clients/${client.id}`)}
                      title={`EDD: ${client.mother_name}`}
                    >
                      <span className="font-semibold">EDD:</span> {client.mother_name}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
