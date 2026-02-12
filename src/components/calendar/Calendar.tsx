import { useState, useEffect } from 'react';
import { addMonths, addWeeks, addDays, subMonths, subWeeks, subDays } from 'date-fns';
import { CalendarHeader } from './CalendarHeader';
import { MonthView } from './MonthView';
import { WeekView } from './WeekView';
import { DayView } from './DayView';
import { EventForm } from './EventForm';
import { Button } from '@/components/ui/button';
import { Plus, Bell } from 'lucide-react';
import type { Event, EventFormData, ViewMode } from '@/types';
import { useEvents } from '@/hooks/useEvents';
import { usePushNotification } from '@/hooks/usePushNotification';

export function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | undefined>();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  
  const { events, loadEvents, addEvent, editEvent, removeEvent } = useEvents();
  const { isSupported, isSubscribed, subscribe, unsubscribe, sendTest } = usePushNotification();

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handlePrev = () => {
    if (viewMode === 'month') {
      setCurrentDate(subMonths(currentDate, 1));
    } else if (viewMode === 'week') {
      setCurrentDate(subWeeks(currentDate, 1));
    } else {
      setCurrentDate(subDays(currentDate, 1));
    }
  };

  const handleNext = () => {
    if (viewMode === 'month') {
      setCurrentDate(addMonths(currentDate, 1));
    } else if (viewMode === 'week') {
      setCurrentDate(addWeeks(currentDate, 1));
    } else {
      setCurrentDate(addDays(currentDate, 1));
    }
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    setSelectedEvent(undefined);
    setIsFormOpen(true);
  };

  const handleEventClick = (event: Event) => {
    setSelectedEvent(event);
    setSelectedDate(undefined);
    setIsFormOpen(true);
  };

  const handleSubmit = async (data: EventFormData) => {
    try {
      if (selectedEvent) {
        await editEvent(selectedEvent.id, data);
      } else {
        await addEvent(data);
      }
      loadEvents();
    } catch (error) {
      console.error('Error saving event:', error);
    }
  };

  const handleDelete = async () => {
    if (selectedEvent) {
      try {
        await removeEvent(selectedEvent.id);
        setIsFormOpen(false);
        loadEvents();
      } catch (error) {
        console.error('Error deleting event:', error);
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-sm border">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <Button onClick={() => {
            setSelectedEvent(undefined);
            setSelectedDate(new Date());
            setIsFormOpen(true);
          }}>
            <Plus className="h-4 w-4 mr-2" />
            일정 추가
          </Button>
        </div>

        {isSupported && (
          <div className="flex items-center gap-2">
            {isSubscribed ? (
              <>
                <Button variant="outline" size="sm" onClick={sendTest}>
                  <Bell className="h-4 w-4 mr-2" />
                  테스트 알림
                </Button>
                <Button variant="outline" size="sm" onClick={unsubscribe}>
                  알림 끄기
                </Button>
              </>
            ) : (
              <Button variant="outline" size="sm" onClick={subscribe}>
                <Bell className="h-4 w-4 mr-2" />
                알림 켜기
              </Button>
            )}
          </div>
        )}
      </div>

      <CalendarHeader
        currentDate={currentDate}
        viewMode={viewMode}
        onPrev={handlePrev}
        onNext={handleNext}
        onToday={handleToday}
        onViewModeChange={setViewMode}
      />

      <div className="flex-1 overflow-auto">
        {viewMode === 'month' && (
          <MonthView
            currentDate={currentDate}
            events={events}
            onDateClick={handleDateClick}
            onEventClick={handleEventClick}
          />
        )}
        {viewMode === 'week' && (
          <WeekView
            currentDate={currentDate}
            events={events}
            onDateClick={handleDateClick}
            onEventClick={handleEventClick}
          />
        )}
        {viewMode === 'day' && (
          <DayView
            currentDate={currentDate}
            events={events}
            onDateClick={handleDateClick}
            onEventClick={handleEventClick}
          />
        )}
      </div>

      <EventForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleSubmit}
        onDelete={selectedEvent ? handleDelete : undefined}
        initialData={selectedEvent}
        selectedDate={selectedDate}
      />
    </div>
  );
}
