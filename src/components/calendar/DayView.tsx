import { useMemo } from 'react';
import {
  format,
  addHours,
  startOfDay,
  isSameDay,
} from 'date-fns';
import { ko } from 'date-fns/locale';
import type { Event } from '@/types';

interface DayViewProps {
  currentDate: Date;
  events: Event[];
  onDateClick: (date: Date) => void;
  onEventClick: (event: Event) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);

export function DayView({ currentDate, events, onDateClick, onEventClick }: DayViewProps) {
  const dayEvents = useMemo(() => {
    return events.filter(event => isSameDay(new Date(event.start_date), currentDate));
  }, [currentDate, events]);

  const allDayEvents = dayEvents.filter(e => e.all_day);
  const timedEvents = dayEvents.filter(e => !e.all_day);

  const getEventsForHour = (hour: number) => {
    return timedEvents.filter(event => {
      const eventStart = new Date(event.start_date);
      return eventStart.getHours() === hour;
    });
  };

  return (
    <div className="flex flex-col h-full overflow-auto">
      {/* Header */}
      <div className="p-4 border-b bg-white sticky top-0 z-10">
        <h3 className="text-lg font-semibold">
          {format(currentDate, 'yyyy년 M월 d일 EEEE', { locale: ko })}
        </h3>
      </div>

      {/* All day events */}
      {allDayEvents.length > 0 && (
        <div className="flex border-b bg-gray-50 p-2">
          <div className="w-16 flex-shrink-0 text-xs text-gray-500 flex items-center">
            종일
          </div>
          <div className="flex-1 flex flex-wrap gap-1">
            {allDayEvents.map(event => (
              <div
                key={event.id}
                onClick={() => onEventClick(event)}
                className="text-sm px-3 py-1.5 rounded cursor-pointer hover:opacity-80"
                style={{ backgroundColor: event.color, color: 'white' }}
              >
                {event.title}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Time grid */}
      <div className="flex flex-1">
        {/* Time labels */}
        <div className="w-16 flex-shrink-0 border-r bg-white">
          {HOURS.map(hour => (
            <div key={hour} className="h-16 border-b text-xs text-gray-500 text-right pr-2 pt-2">
              {format(addHours(startOfDay(new Date()), hour), 'HH:mm')}
            </div>
          ))}
        </div>

        {/* Events grid */}
        <div className="flex-1">
          {HOURS.map(hour => {
            const hourEvents = getEventsForHour(hour);
            return (
              <div
                key={hour}
                onClick={() => {
                  const clickedDate = new Date(currentDate);
                  clickedDate.setHours(hour);
                  onDateClick(clickedDate);
                }}
                className="h-16 border-b hover:bg-gray-50 cursor-pointer relative"
              >
                {hourEvents.map(event => (
                  <div
                    key={event.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onEventClick(event);
                    }}
                    className="absolute inset-x-2 top-1 text-sm px-3 py-1 rounded cursor-pointer hover:opacity-80 z-10 shadow-sm"
                    style={{ backgroundColor: event.color + '20', color: event.color, borderLeft: `3px solid ${event.color}` }}
                  >
                    <span className="font-medium">{format(new Date(event.start_date), 'HH:mm')}</span>
                    <span className="ml-2">{event.title}</span>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
