import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import { TrendingUp, Calendar, CalendarDays, CalendarClock } from "lucide-react";
import { useStore } from "../../store/useStore";

type TimeRange = "today" | "month" | "year" | "all";

export function ServiceRanking() {
  const { sessions, classes } = useStore();
  const [timeRange, setTimeRange] = useState<TimeRange>("month");

  const ranking = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const currentMonthStr = todayStr.substring(0, 7);
    const currentYearStr = todayStr.substring(0, 4);

    const counts: Record<string, number> = {};

    // Count Sessions (Consultations)
    sessions.forEach(session => {
      let isIncluded = false;
      if (timeRange === "all") isIncluded = true;
      else if (timeRange === "today" && session.date === todayStr) isIncluded = true;
      else if (timeRange === "month" && session.date.startsWith(currentMonthStr)) isIncluded = true;
      else if (timeRange === "year" && session.date.startsWith(currentYearStr)) isIncluded = true;

      // Group similar services/names
      let serviceName = session.type || "Other";
      if (serviceName.startsWith("Consultation: ")) {
        serviceName = serviceName.substring(14); // Remove prefix for cleaner UI
      }

      if (isIncluded) {
        counts[serviceName] = (counts[serviceName] || 0) + 1;
      }
    });

    // Count Classes
    classes.forEach(cls => {
      let isIncluded = false;
      if (timeRange === "all") isIncluded = true;
      else if (timeRange === "today" && cls.date === todayStr) isIncluded = true;
      else if (timeRange === "month" && cls.date.startsWith(currentMonthStr)) isIncluded = true;
      else if (timeRange === "year" && cls.date.startsWith(currentYearStr)) isIncluded = true;

      let serviceName = cls.name || "Class";

      if (isIncluded) {
        // Assume participants count if available, otherwise just 1 per class occurrence
        // We'll count the number of participants as the demand size.
        const participantsCount = parseInt(cls.participants) || cls.participantList?.length || 1; 
        counts[serviceName] = (counts[serviceName] || 0) + participantsCount;
      }
    });

    const sortedCounts = Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5); // Top 5 services

    return sortedCounts;
  }, [sessions, classes, timeRange]);

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between pb-4 border-b border-stone-100">
        <div>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-rose-500" />
            Top Services in Demand
          </CardTitle>
          <p className="text-sm text-stone-500 mt-1">Live ranking of most popular services.</p>
        </div>
        <div className="flex bg-stone-100/80 p-1 rounded-lg">
          <button 
            onClick={() => setTimeRange("today")} 
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${timeRange === 'today' ? 'bg-white shadow-sm text-stone-900' : 'text-stone-500 hover:text-stone-700'}`}
          >
            Today
          </button>
          <button 
            onClick={() => setTimeRange("month")} 
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${timeRange === 'month' ? 'bg-white shadow-sm text-stone-900' : 'text-stone-500 hover:text-stone-700'}`}
          >
            Month
          </button>
          <button 
            onClick={() => setTimeRange("year")} 
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${timeRange === 'year' ? 'bg-white shadow-sm text-stone-900' : 'text-stone-500 hover:text-stone-700'}`}
          >
            Year
          </button>
        </div>
      </CardHeader>
      <CardContent className="pt-6 flex-1">
        {ranking.length > 0 ? (
          <div className="space-y-5">
            {ranking.map((item, index) => {
              const maxCount = ranking[0].count;
              const percentage = Math.round((item.count / maxCount) * 100);
              
              // Give top 3 distinct colors
              let rankColor = "text-stone-500 bg-stone-100";
              let barColor = "bg-stone-200";
              if (index === 0) { rankColor = "text-amber-700 bg-amber-100"; barColor = "bg-amber-400"; }
              else if (index === 1) { rankColor = "text-stone-700 bg-stone-200"; barColor = "bg-stone-300"; }
              else if (index === 2) { rankColor = "text-amber-900 bg-amber-50"; barColor = "bg-amber-200"; }

              return (
                <div key={item.name} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold ${rankColor}`}>
                        #{index + 1}
                      </div>
                      <span className="text-sm font-medium text-stone-800">{item.name}</span>
                    </div>
                    <span className="text-sm font-semibold text-stone-600">{item.count}</span>
                  </div>
                  <div className="h-2 w-full bg-stone-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${barColor} transition-all duration-1000 ease-out`} 
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-stone-500 space-y-3 py-8">
            <CalendarClock className="h-10 w-10 text-stone-300" />
            <p className="text-sm">No data available for this period.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
