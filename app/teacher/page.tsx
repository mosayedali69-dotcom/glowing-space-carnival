'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/use-toast';

const btnClasses = 'h-20 w-full text-lg';

type Child = { id: string; name: string; photoUrl?: string | null };
type EventItem = { id: string; eventType: string; eventTime: string; note?: string | null; metadata?: any };
type MoodOption = { emoji: string; label: string; meaning: string };

const eventOptions = [
  { key: 'MEAL_BREAKFAST', label: 'إفطار', emoji: '🍳' },
  { key: 'MEAL_LUNCH', label: 'غداء', emoji: '🍱' },
  { key: 'MEAL_SNACK', label: 'سناك', emoji: '🍎' },
  { key: 'NAP_START', label: 'نوم البداية', emoji: '😴' },
  { key: 'NAP_END', label: 'نوم النهاية', emoji: '⏰' },
  { key: 'POTTY', label: 'تواليت', emoji: '🚽' },
  { key: 'MOOD', label: 'مزاج', emoji: '😊' },
  { key: 'NOTE', label: 'ملاحظة', emoji: '📝' },
] as const;

const moodOptions: MoodOption[] = [
  { emoji: '😄', label: 'مبسوط', meaning: 'سعيد ومتفائل' },
  { emoji: '😊', label: 'مرتاح', meaning: 'هادئ ومسترخٍ' },
  { emoji: '😐', label: 'عادي', meaning: 'طبيعي بدون تغيير' },
  { emoji: '😢', label: 'حزين', meaning: 'متأثر أو حزين' },
  { emoji: '😠', label: 'غاضب', meaning: 'مضايق أو منزعج' },
];

export default function TeacherPage() {
  const [children, setChildren] = useState<Child[]>([]);
  const [selectedChildId, setSelectedChildId] = useState('');
  const [events, setEvents] = useState<EventItem[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState<'MOOD' | 'NOTE' | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [pendingEventKey, setPendingEventKey] = useState<string | null>(null);
  const [pendingEventLabel, setPendingEventLabel] = useState('');

  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  useEffect(() => {
    fetch('/api/children')
      .then((response) => response.json())
      .then((data) => {
        setChildren(data.children ?? []);
        if (data.children?.[0]) {
          setSelectedChildId(data.children[0].id);
        }
      });
  }, []);

  useEffect(() => {
    if (!selectedChildId) return;
    fetch(`/api/events?childId=${selectedChildId}&date=${today}`)
      .then((response) => response.json())
      .then((data) => setEvents(data.events ?? []));
  }, [selectedChildId, today]);

  const refreshEvents = () => {
    if (!selectedChildId) return;
    fetch(`/api/events?childId=${selectedChildId}&date=${today}`)
      .then((response) => response.json())
      .then((data) => setEvents(data.events ?? []));
  };

  const postEvent = async (eventType: string, metadata?: any, noteValue?: string) => {
    if (!selectedChildId) return;
    const response = await fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        childId: selectedChildId,
        eventType,
        metadata,
        note: noteValue,
        loggedBy: 'Teacher',
      }),
    });
    if (response.ok) {
      toast({ title: '✓ Logged!' });
      refreshEvents();
    }
  };

  const submitEvent = async (eventType: string) => {
    if (eventType === 'NAP_END') {
      const lastNapStart = events.slice().reverse().find((event) => event.eventType === 'NAP_START');
      const startTime = lastNapStart ? new Date(lastNapStart.eventTime) : null;
      const endTime = new Date();
      const durationMinutes = startTime ? Math.round((endTime.getTime() - startTime.getTime()) / 60000) : 0;
      await postEvent('NAP_END', { durationMinutes });
      return;
    }
    await postEvent(eventType);
  };

  const handleEventClick = async (eventType: string) => {
    if (eventType === 'MOOD') {
      setDialogType('MOOD');
      setDialogOpen(true);
      return;
    }
    if (eventType === 'NOTE') {
      setDialogType('NOTE');
      setDialogOpen(true);
      return;
    }

    const selectedOption = eventOptions.find((option) => option.key === eventType);
    setPendingEventKey(eventType);
    setPendingEventLabel(selectedOption?.label ?? '');
    setConfirmationOpen(true);
  };

  const confirmPendingEvent = async () => {
    if (!pendingEventKey) return;
    await submitEvent(pendingEventKey);
    setConfirmationOpen(false);
    setPendingEventKey(null);
    setPendingEventLabel('');
  };

  const saveMood = async (emoji: string) => {
    await postEvent('MOOD', { emoji });
    setDialogOpen(false);
    setDialogType(null);
  };

  const saveNote = async () => {
    await postEvent('NOTE', undefined, noteDraft.trim());
    setDialogOpen(false);
    setDialogType(null);
    setNoteDraft('');
  };

  const selectedChild = children.find((child) => child.id === selectedChildId);

  return (
    <main className="min-h-screen bg-slate-100 p-4 md:p-8">
      <Card className="mx-auto max-w-5xl shadow-xl">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-2xl">🌸 سجل حضانة</CardTitle>
          <Link href={`/parent?childId=${selectedChildId || ''}`} className="text-sm font-medium text-slate-700">
            عرض للوالدين →
          </Link>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-3">
            <span className="font-medium">اختار الطفل:</span>
            <Select value={selectedChildId} onValueChange={setSelectedChildId}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="اختار طفل" />
              </SelectTrigger>
              <SelectContent>
                {children.map((child) => (
                  <SelectItem key={child.id} value={child.id}>
                    {child.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {eventOptions.map((option) => (
              <Button key={option.key} size="lg" className={btnClasses} onClick={() => handleEventClick(option.key)}>
                {option.emoji} {option.label}
              </Button>
            ))}
          </div>

          <div className="rounded-xl border bg-slate-50 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">سجل اليوم لـ {selectedChild?.name ?? 'الطفل'} ({events.length} حدث)</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {events.map((event) => (
                <div key={event.id} className="rounded-full bg-white px-3 py-2 text-sm shadow-sm">
                  {event.eventType === 'MEAL_BREAKFAST' && '🍳'}
                  {event.eventType === 'MEAL_LUNCH' && '🍱'}
                  {event.eventType === 'MEAL_SNACK' && '🍎'}
                  {event.eventType === 'NAP_START' && '😴'}
                  {event.eventType === 'NAP_END' && '⏰'}
                  {event.eventType === 'POTTY' && '🚽'}
                  {event.eventType === 'MOOD' && '😊'}
                  {event.eventType === 'NOTE' && '📝'}
                  {' '}
                  {new Date(event.eventTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={confirmationOpen} onOpenChange={setConfirmationOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تأكيد القرار</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600">هل تريد تسجيل قرار {pendingEventLabel || 'هذا الإجراء'} الآن؟</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setConfirmationOpen(false); setPendingEventKey(null); setPendingEventLabel(''); }}>
              تعديل
            </Button>
            <Button onClick={confirmPendingEvent}>تأكيد</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dialogType === 'MOOD' ? 'اختار المزاج' : 'اكتب ملاحظة'}</DialogTitle>
          </DialogHeader>
          {dialogType === 'MOOD' ? (
            <div className="flex flex-wrap gap-3">
              {moodOptions.map((mood) => (
                <Button
                  key={mood.emoji}
                  variant="outline"
                  className="flex h-24 w-24 flex-col items-center justify-center gap-1 px-2 text-center"
                  onClick={() => saveMood(mood.emoji)}
                >
                  <span className="text-2xl">{mood.emoji}</span>
                  <span className="text-sm font-medium text-slate-700">{mood.label}</span>
                  <span className="text-[10px] text-slate-500">{mood.meaning}</span>
                </Button>
              ))}
            </div>
          ) : (
            <Textarea value={noteDraft} onChange={(event) => setNoteDraft(event.target.value)} placeholder="اكتب ملاحظة قصيرة..." />
          )}
          <DialogFooter>
            {dialogType === 'NOTE' ? (
              <Button onClick={saveNote}>حفظ الملاحظة</Button>
            ) : null}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
