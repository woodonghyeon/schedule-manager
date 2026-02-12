export interface Event {
  id: number;
  title: string;
  description?: string;
  start_date: string;
  end_date: string;
  all_day: number;
  category: string;
  color: string;
  reminder_minutes: number;
  created_at: string;
  updated_at: string;
}

export interface EventFormData {
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  all_day: boolean;
  category: string;
  color: string;
  reminder_minutes: number;
}

export interface PushSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export type ViewMode = 'month' | 'week' | 'day';

export const CATEGORIES = [
  { value: 'work', label: '업무', color: '#4f46e5' },
  { value: 'personal', label: '개인', color: '#10b981' },
  { value: 'meeting', label: '회의', color: '#f59e0b' },
  { value: 'important', label: '중요', color: '#ef4444' },
  { value: 'default', label: '기본', color: '#6b7280' },
] as const;

export const REMINDER_OPTIONS = [
  { value: 0, label: '알림 없음' },
  { value: 5, label: '5분 전' },
  { value: 10, label: '10분 전' },
  { value: 15, label: '15분 전' },
  { value: 30, label: '30분 전' },
  { value: 60, label: '1시간 전' },
  { value: 1440, label: '1일 전' },
] as const;
