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
    <main className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 p-4 md:p-8">
      <Card className="mx-auto max-w-2xl shadow-2xl border-0">
        <CardContent className="p-0">
          {/* Header */}
          <div className="bg-gradient-to-r from-pink-500 to-purple-500 text-white p-6 rounded-t-lg">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold">📅 يوم {child?.name ?? 'الطفل'}</h1>
                <p className="text-pink-100 mt-1">{new Date().toLocaleDateString('ar-EG', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
              </div>
              <Button 
                className="bg-white text-pink-600 hover:bg-pink-50 shadow-lg"
                size="lg"
                onClick={shareTimeline}
              >
                <Share2 className="h-5 w-5 ml-2" />
                مشاركة
              </Button>
            </div>
          </div>

          {/* Events or Empty State */}
          <div className="p-6">
            {events.length === 0 ? (
              <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-12 text-center">
                <p className="text-2xl mb-2">🌙</p>
                <p className="text-slate-600 font-medium">لم يتم تسجيل أي أحداث حتى الآن</p>
                <p className="text-sm text-slate-500 mt-1">سيتم تحديث الصفحة كل 30 ثانية</p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-slate-600 mb-4">
                  <span>📝</span>
                  <span>إجمالي الأحداث اليوم: <strong className="text-slate-800">{events.length}</strong></span>
                </div>
                {events.map((event, index) => (
                  <div 
                    key={event.id} 
                    className="rounded-lg border-l-4 border-l-purple-400 bg-white p-4 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <div className="mt-1 text-2xl">{labels[event.eventType]?.split(' ')[0] || '📋'}</div>
                        <div className="flex-1">
                          <div className="font-semibold text-slate-800">
                            {labels[event.eventType]?.split(' ').slice(1).join(' ') || event.eventType}
                          </div>
                          <div className="text-xs text-slate-500 mt-1">
                            🕐 {new Date(event.eventTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                          {event.note ? <div className="mt-2 text-sm text-slate-600 bg-blue-50 p-2 rounded border-l-2 border-blue-300">💬 {event.note}</div> : null}
                          {event.eventType === 'NAP_END' && event.metadata?.durationMinutes ? <div className="mt-2 text-sm text-slate-600 bg-yellow-50 p-2 rounded">⏱️ المدة: {event.metadata.durationMinutes} دقيقة</div> : null}
                          {event.eventType === 'MOOD' && event.metadata?.emoji ? <div className="mt-2 text-sm text-slate-600 bg-green-50 p-2 rounded">😊 المزاج: {event.metadata.emoji}</div> : null}
                        </div>
                      </div>
                      <div className="text-xs font-medium text-slate-400">#{index + 1}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t bg-slate-50 p-4 rounded-b-lg text-center text-xs text-slate-600">
            <p>✅ التطبيق آمن وموثوق • التحديث التلقائي كل 30 ثانية</p>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
