import type { Event, EventFormData, PushSubscription } from '@/types';

const API_BASE = '/api';

export async function fetchEvents(start?: string, end?: string): Promise<Event[]> {
  const params = new URLSearchParams();
  if (start) params.append('start', start);
  if (end) params.append('end', end);
  
  const response = await fetch(`${API_BASE}/events?${params}`);
  if (!response.ok) throw new Error('Failed to fetch events');
  return response.json();
}

export async function fetchEvent(id: number): Promise<Event> {
  const response = await fetch(`${API_BASE}/events/${id}`);
  if (!response.ok) throw new Error('Failed to fetch event');
  return response.json();
}

export async function createEvent(data: EventFormData): Promise<Event> {
  const response = await fetch(`${API_BASE}/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to create event');
  return response.json();
}

export async function updateEvent(id: number, data: EventFormData): Promise<Event> {
  const response = await fetch(`${API_BASE}/events/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to update event');
  return response.json();
}

export async function deleteEvent(id: number): Promise<void> {
  const response = await fetch(`${API_BASE}/events/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete event');
}

export async function getVapidPublicKey(): Promise<string> {
  const response = await fetch(`${API_BASE}/vapid-public-key`);
  if (!response.ok) throw new Error('Failed to get VAPID key');
  const data = await response.json();
  return data.publicKey;
}

export async function subscribePush(subscription: PushSubscription): Promise<void> {
  const response = await fetch(`${API_BASE}/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(subscription),
  });
  if (!response.ok) throw new Error('Failed to subscribe');
}

export async function unsubscribePush(endpoint: string): Promise<void> {
  const response = await fetch(`${API_BASE}/unsubscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ endpoint }),
  });
  if (!response.ok) throw new Error('Failed to unsubscribe');
}

export async function sendTestNotification(): Promise<void> {
  const response = await fetch(`${API_BASE}/send-test-notification`, {
    method: 'POST',
  });
  if (!response.ok) throw new Error('Failed to send test notification');
}
