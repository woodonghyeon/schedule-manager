import { useMemo } from 'react';
import {
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isToday,
  addHours,
  startOfDay,
  isSameDay,
} from 'date-fns';
import { ko } from 'date-fns/locale';
import type { Event } from '@/types';
import { cn } from '@/lib/utils';

interface WeekViewProps {
  currentDate: Date;
  events: Event[];
  onDateClick: (date: Date) => void;
  onEventClick: (event: Event) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);

export function WeekView({ currentDate, events, onDateClick, onEventClick }: WeekViewProps) {
  const days = useMemo(() => {
    const weekStart = startOfWeek(currentDate, { weekStartsOn: 0 });
    const weekEnd = endOfWeek(currentDate, { weekStartsOn: 0 });
    return eachDayOfInterval({ start: weekStart, end: weekEnd });
  }, [currentDate]);

  const getEventsForDayAndHour = (date: Date, hour: number) => {
    return events.filter(event => {
      const eventStart = new Date(event.start_date);
      const eventDay = new Date(date);
      eventDay.setHours(hour, 0, 0, 0);
      const nextHour = new Date(eventDay);
      nextHour.setHours(hour + 1, 0, 0, 0);
      
      return isSameDay(eventStart, date) && 
             eventStart.getHours() === hour &&
             !event.all_day;
    });
  };

  const getAllDayEvents = (date: Date) => {
    return events.filter(event => {
      const eventStart = new Date(event.start_date);
      return isSameDay(eventStart, date) && event.all_day;
    });
  };

  return (
    <div className="flex flex-col h-full overflow-auto">
      {/* Header */}
      <div className="flex border-b sticky top-0 bg-white z-10">
        <div className="w-16 flex-shrink-0 border-r" />
        {days.map((day, index) => {
          const isTodayDate = isToday(day);
          return (
            <div
              key={day.toISOString()}
              className={cn(
                'flex-1 py-2 text-center border-r min-w-[80px]',
                isTodayDate && 'bg-blue-50'
              )}
            >
              <div className={cn(
                'text-xs',
                index === 0 ? 'text-red-500' : index === 6 ? 'text-blue-500' : 'text-gray-500'
              )}>
                {format(day, 'EEE', { locale: ko })}
              </div>
              <div className={cn(
                'text-lg font-semibold mt-1',
                isTodayDate && 'bg-blue-600 text-white w-8 h-8 rounded-full flex items-center justify-center mx-auto'
              )}>
                {format(day, 'd')}
              </div>
            </div>
          );
        })}
      </div>

      {/* All day events */}
      <div className="flex border-b bg-gray-50">
        <div className="w-16 flex-shrink-0 border-r p-2 text-xs text-gray-500 flex items-center justify-center">
          종일
        </div>
        {days.map(day => {
          const allDayEvents = getAllDayEvents(day);
          return (
            <div key={day.toISOString()} className="flex-1 border-r min-w-[80px] p-1">
              {allDayEvents.map(event => (
                <div
                  key={event.id}
                  onClick={() => onEventClick(event)}
                  className="text-xs px-2 py-1 rounded mb-1 cursor-pointer hover:opacity-80"
                  style={{ backgroundColor: event.color, color: 'white' }}
                >
                  {event.title}
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {/* Time grid */}
      <div className="flex flex-1">
        {/* Time labels */}
        <div className="w-16 flex-shrink-0 border-r bg-white">
          {HOURS.map(hour => (
            <div key={hour} className="h-12 border-b text-xs text-gray-500 text-right pr-2 pt-1">
              {format(addHours(startOfDay(new Date()), hour), 'HH:mm')}
            </div>
          ))}
        </div>

        {/* Days grid */}
        <div className="flex flex-1">
          {days.map(day => (
            <div key={day.toISOString()} className="flex-1 border-r min-w-[80px]">
              {HOURS.map(hour => {
                const hourEvents = getEventsForDayAndHour(day, hour);
                return (
                  <div
                    key={hour}
                    onClick={() => {
                      const clickedDate = new Date(day);
                      clickedDate.setHours(hour);
                      onDateClick(clickedDate);
                    }}
                    className="h-12 border-b hover:bg-gray-50 cursor-pointer relative"
                  >
                    {hourEvents.map(event => (
                      <div
                        key={event.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onEventClick(event);
                        }}
                        className="absolute inset-x-1 top-0.5 text-xs px-2 py-0.5 rounded cursor-pointer hover:opacity-80 z-10"
                        style={{ backgroundColor: event.color + '20', color: event.color }}
                      >
                        {event.title}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
