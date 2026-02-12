import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';
import { Trash2 } from 'lucide-react';
import type { Event, EventFormData } from '@/types';
import { CATEGORIES, REMINDER_OPTIONS } from '@/types';

interface EventFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: EventFormData) => void;
  onDelete?: () => void;
  initialData?: Event;
  selectedDate?: Date;
}

export function EventForm({ isOpen, onClose, onSubmit, onDelete, initialData, selectedDate }: EventFormProps) {
  const [formData, setFormData] = useState<EventFormData>({
    title: '',
    description: '',
    start_date: format(selectedDate || new Date(), "yyyy-MM-dd'T'HH:mm"),
    end_date: format(selectedDate || new Date(), "yyyy-MM-dd'T'HH:mm"),
    all_day: false,
    category: 'default',
    color: '#4f46e5',
    reminder_minutes: 15,
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title,
        description: initialData.description || '',
        start_date: format(new Date(initialData.start_date), "yyyy-MM-dd'T'HH:mm"),
        end_date: format(new Date(initialData.end_date), "yyyy-MM-dd'T'HH:mm"),
        all_day: initialData.all_day === 1,
        category: initialData.category,
        color: initialData.color,
        reminder_minutes: initialData.reminder_minutes,
      });
    } else if (selectedDate) {
      const endDate = new Date(selectedDate);
      endDate.setHours(endDate.getHours() + 1);
      setFormData(prev => ({
        ...prev,
        start_date: format(selectedDate, "yyyy-MM-dd'T'HH:mm"),
        end_date: format(endDate, "yyyy-MM-dd'T'HH:mm"),
      }));
    }
  }, [initialData, selectedDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    onClose();
  };

  const handleCategoryChange = (value: string) => {
    const category = CATEGORIES.find(c => c.value === value);
    setFormData(prev => ({
      ...prev,
      category: value,
      color: category?.color || prev.color,
    }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{initialData ? '일정 수정' : '일정 추가'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">제목 *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="일정 제목을 입력하세요"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">설명</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="일정 설명을 입력하세요"
              rows={3}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="all_day"
              checked={formData.all_day}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, all_day: checked }))}
            />
            <Label htmlFor="all_day">종일 일정</Label>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>시작 시간</Label>
              <Input
                type={formData.all_day ? 'date' : 'datetime-local'}
                value={formData.all_day 
                  ? formData.start_date.split('T')[0] 
                  : formData.start_date}
                onChange={(e) => {
                  const value = formData.all_day 
                    ? e.target.value + 'T00:00' 
                    : e.target.value;
                  setFormData(prev => ({ ...prev, start_date: value }));
                }}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>종료 시간</Label>
              <Input
                type={formData.all_day ? 'date' : 'datetime-local'}
                value={formData.all_day 
                  ? formData.end_date.split('T')[0] 
                  : formData.end_date}
                onChange={(e) => {
                  const value = formData.all_day 
                    ? e.target.value + 'T23:59' 
                    : e.target.value;
                  setFormData(prev => ({ ...prev, end_date: value }));
                }}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>카테고리</Label>
            <Select value={formData.category} onValueChange={handleCategoryChange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map(cat => (
                  <SelectItem key={cat.value} value={cat.value}>
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: cat.color }}
                      />
                      {cat.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>알림 설정</Label>
            <Select 
              value={formData.reminder_minutes.toString()} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, reminder_minutes: parseInt(value) }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {REMINDER_OPTIONS.map(opt => (
                  <SelectItem key={opt.value} value={opt.value.toString()}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter className="gap-2">
            {initialData && onDelete && (
              <Button 
                type="button" 
                variant="destructive" 
                onClick={onDelete}
                className="mr-auto"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                삭제
              </Button>
            )}
            <Button type="button" variant="outline" onClick={onClose}>
              취소
            </Button>
            <Button type="submit">
              {initialData ? '수정' : '추가'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
