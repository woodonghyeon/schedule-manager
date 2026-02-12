import { useState, useCallback } from 'react';
import { fetchEvents, createEvent, updateEvent, deleteEvent } from '@/lib/api';
import type { Event, EventFormData } from '@/types';
import { toast } from 'sonner';

export function useEvents() {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadEvents = useCallback(async (start?: string, end?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchEvents(start, end);
      setEvents(data);
    } catch (err) {
      setError('일정을 불러오는데 실패했습니다');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const addEvent = async (data: EventFormData) => {
    setIsLoading(true);
    try {
      const newEvent = await createEvent(data);
      setEvents(prev => [...prev, newEvent]);
      toast.success('일정이 추가되었습니다');
      return newEvent;
    } catch (err) {
      toast.error('일정 추가에 실패했습니다');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const editEvent = async (id: number, data: EventFormData) => {
    setIsLoading(true);
    try {
      const updatedEvent = await updateEvent(id, data);
      setEvents(prev => prev.map(e => e.id === id ? updatedEvent : e));
      toast.success('일정이 수정되었습니다');
      return updatedEvent;
    } catch (err) {
      toast.error('일정 수정에 실패했습니다');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const removeEvent = async (id: number) => {
    setIsLoading(true);
    try {
      await deleteEvent(id);
      setEvents(prev => prev.filter(e => e.id !== id));
      toast.success('일정이 삭제되었습니다');
    } catch (err) {
      toast.error('일정 삭제에 실패했습니다');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    events,
    isLoading,
    error,
    loadEvents,
    addEvent,
    editEvent,
    removeEvent,
  };
}
