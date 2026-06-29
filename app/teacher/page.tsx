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
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <Card className="mx-auto max-w-6xl shadow-2xl border-0">
        <CardHeader className="bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-t-lg">
          <div className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-3xl font-bold">🌸 لوحة تحكم المعلمة</CardTitle>
              <p className="text-blue-100 mt-1">نظام متقدم لتسجيل أنشطة الأطفال اليومية</p>
            </div>
            <Link href={`/parent?childId=${selectedChildId || ''}`} className="bg-white text-purple-600 hover:bg-blue-50 px-4 py-2 rounded-lg font-medium text-sm transition">
              📱 عرض للوالدين →
            </Link>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 p-6">
          {/* Child Selector */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg border border-blue-200">
            <label className="block text-sm font-semibold text-slate-700 mb-3">اختر الطفل 👧👦</label>
            <Select value={selectedChildId} onValueChange={setSelectedChildId}>
              <SelectTrigger className="w-full md:w-64 border-2 border-blue-300 hover:border-blue-400">
                <SelectValue placeholder="اختر طفل للبدء" />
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

          {/* Events Grid */}
          <div>
            <h2 className="text-lg font-bold text-slate-800 mb-3">أحداث اليوم الرئيسية 📋</h2>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-4">
              {eventOptions.map((option) => (
                <Button 
                  key={option.key} 
                  className="h-24 flex flex-col items-center justify-center gap-1 bg-gradient-to-br from-slate-50 to-slate-100 border-2 border-slate-300 text-slate-700 hover:from-blue-100 hover:to-purple-100 hover:border-purple-400 hover:text-slate-900 transition-all shadow-sm font-semibold"
                  onClick={() => handleEventClick(option.key)}
                >
                  <span className="text-3xl">{option.emoji}</span>
                  <span className="text-xs">{option.label}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Events Log */}
          <div className="rounded-lg border-2 border-slate-200 bg-white p-6 shadow-lg">
            <div className="mb-4">
              <h3 className="text-lg font-bold text-slate-800">📝 سجل اليوم</h3>
              <p className="text-sm text-slate-600">
                {selectedChild?.name || 'الطفل'} • {events.length} حدث مسجل
              </p>
            </div>
            {events.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-slate-500">لم يتم تسجيل أي أحداث حتى الآن</p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {events.map((event) => (
                  <div key={event.id} className="rounded-full bg-gradient-to-r from-blue-100 to-purple-100 border border-purple-300 px-4 py-2 text-sm font-medium text-slate-700 shadow-sm">
                    {event.eventType === 'MEAL_BREAKFAST' && '🍳'}
                    {event.eventType === 'MEAL_LUNCH' && '🍱'}
                    {event.eventType === 'MEAL_SNACK' && '🍎'}
                    {event.eventType === 'NAP_START' && '😴'}
                    {event.eventType === 'NAP_END' && '⏰'}
                    {event.eventType === 'POTTY' && '🚽'}
                    {event.eventType === 'MOOD' && '😊'}
                    {event.eventType === 'NOTE' && '📝'}
                    {' '}
                    <span className="font-semibold">{new Date(event.eventTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                ))}
              </div>
            )}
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
