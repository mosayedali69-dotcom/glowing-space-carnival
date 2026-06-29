'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

type EventItem = { id: string; eventType: string; eventTime: string; note?: string | null; metadata?: any };
type Child = { id: string; name: string; photoUrl?: string | null };

const labels: Record<string, string> = {
  MEAL_BREAKFAST: '🍳 إفطار',
  MEAL_LUNCH: '🍱 غداء',
  MEAL_SNACK: '🍎 سناك',
  NAP_START: '😴 بدأ النوم',
  NAP_END: '⏰ انتهى النوم',
  POTTY: '🚽 تواليت',
  MOOD: '😊 مزاج',
  NOTE: '📝 ملاحظة',
};

export default function ParentClient() {
  const searchParams = useSearchParams();
  const childId = searchParams?.get('childId') ?? '';
  const [events, setEvents] = useState<EventItem[]>([]);
  const [child, setChild] = useState<Child | null>(null);

  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  useEffect(() => {
    const load = async () => {
      if (!childId) return;
      const response = await fetch(`/api/events?childId=${childId}&date=${today}`);
      const data = await response.json();
      setEvents(data.events ?? []);
      const childrenResponse = await fetch('/api/children');
      const childrenData = await childrenResponse.json();
      const matchedChild = (childrenData.children ?? []).find((item: Child) => item.id === childId);
      setChild(matchedChild ?? null);
    };
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, [childId, today]);

  const shareTimeline = async () => {
    const summary = events.map((event) => {
      const time = new Date(event.eventTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const note = event.note ? ` — ${event.note}` : '';
      return `${time} ${labels[event.eventType] ?? event.eventType}${note}`;
    }).join('\n');

    if (navigator.share) {
      await navigator.share({ title: `يوم ${child?.name ?? 'الطفل'}`, text: summary || 'ما فيش أحداث مسجلة النهاردة 🌙' });
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 p-4">
      <Card className="mx-auto max-w-xl shadow-lg">
        <CardContent className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold">يوم {child?.name ?? 'الطفل'} 🌸</h1>
              <p className="text-sm text-slate-500">{new Date().toLocaleDateString('ar-EG', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
            </div>
            <Button variant="outline" size="icon" onClick={shareTimeline}>
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
          {events.length === 0 ? (
            <div className="rounded-xl border border-dashed p-6 text-center text-slate-500">ما فيش أحداث مسجلة النهاردة 🌙</div>
          ) : (
            <div className="space-y-4">
              {events.map((event) => (
                <div key={event.id} className="rounded-xl border bg-white p-4 shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className="mt-1 h-3 w-3 rounded-full bg-rose-400" />
                    <div>
                      <div className="text-sm font-semibold text-slate-700">
                        {new Date(event.eventTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} {labels[event.eventType] ?? event.eventType}
                      </div>
                      {event.note ? <div className="mt-1 text-sm text-slate-600">{event.note}</div> : null}
                      {event.eventType === 'NAP_END' && event.metadata?.durationMinutes ? <div className="mt-1 text-sm text-slate-600">المدة: {event.metadata.durationMinutes} دقيقة</div> : null}
                      {event.eventType === 'MOOD' && event.metadata?.emoji ? <div className="mt-1 text-sm text-slate-600">المزاج: {event.metadata.emoji}</div> : null}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
