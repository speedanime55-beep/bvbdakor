"use client";

import React, { useEffect, useState } from "react";
import { Calendar as CalendarIcon, MapPin } from "lucide-react";

export default function StudentEventsPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/student/events")
      .then((r) => r.json())
      .then((d) => {
        setEvents(d.events || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const upcoming = events.filter((e) => new Date(e.date) >= new Date());
  const past = events.filter((e) => new Date(e.date) < new Date());

  const EventCard = ({ event, isPast }: { event: any, isPast?: boolean }) => (
    <div className={`rounded-2xl border ${isPast ? 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 shadow-sm'} overflow-hidden flex flex-col sm:flex-row group`}>
      <div className={`sm:w-48 shrink-0 flex flex-col items-center justify-center p-6 ${isPast ? 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400' : 'bg-blue-600 text-slate-900 dark:text-white'}`}>
        <span className="text-sm font-bold uppercase tracking-wider">{new Date(event.date).toLocaleString('default', { month: 'short' })}</span>
        <span className="text-5xl font-black my-1">{new Date(event.date).getDate()}</span>
        <span className="text-sm font-semibold">{new Date(event.date).getFullYear()}</span>
      </div>
      <div className="p-6 flex-1 flex flex-col">
        <h3 className={`text-xl font-bold mb-2 ${isPast ? 'text-slate-500' : 'text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors'}`}>{event.title}</h3>
        <p className={`text-sm mb-6 flex-1 ${isPast ? 'text-slate-500 dark:text-slate-400' : 'text-slate-600 dark:text-slate-300'}`}>{event.description}</p>
        <div className={`flex flex-wrap items-center gap-4 text-xs font-semibold ${isPast ? 'text-slate-500 dark:text-slate-400' : 'text-slate-500'}`}>
          <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {event.location}</span>
          <span className="flex items-center gap-1.5"><CalendarIcon className="w-4 h-4" /> {new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Campus Events</h1>
        <p className="text-sm text-slate-500 mt-1">Upcoming workshops, seminars, and cultural programs</p>
      </div>

      <div className="space-y-6">
        {upcoming.length > 0 ? (
          upcoming.map((e) => <EventCard key={e.id} event={e} />)
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 text-center shadow-sm border border-slate-100 dark:border-slate-800">
            <CalendarIcon className="w-12 h-12 text-slate-600 dark:text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Upcoming Events</h3>
          </div>
        )}
      </div>

      {past.length > 0 && (
        <div className="pt-8 space-y-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Past Events</h2>
          {past.map((e) => <EventCard key={e.id} event={e} isPast />)}
        </div>
      )}
    </div>
  );
}
