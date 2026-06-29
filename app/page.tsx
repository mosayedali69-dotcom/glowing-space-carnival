'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function HomePage() {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const response = await fetch('/api/pin-check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin }),
    });
    const data = await response.json();
    if (data.ok) {
      router.push('/teacher');
    } else {
      setError('الرقم السري غلط');
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mb-4 text-6xl">🌸</div>
          <h1 className="text-4xl font-bold text-slate-800">تطبيق الحضانات</h1>
          <p className="mt-2 text-slate-600">سجل يومي احترافي للأطفال</p>
        </div>

        <Card className="border-0 shadow-2xl">
          <CardHeader className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-t-lg">
            <CardTitle className="text-center text-3xl text-slate-700">🔐 مرحباً بك</CardTitle>
            <p className="text-center mt-2 text-sm text-slate-600">أدخل الرقم السري للدخول</p>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">الرقم السري</label>
                <Input
                  type="password"
                  maxLength={4}
                  placeholder="0000"
                  value={pin}
                  onChange={(event) => setPin(event.target.value)}
                  className="text-center text-2xl tracking-widest font-bold"
                />
              </div>
              <Button 
                className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 h-12 text-lg font-semibold"
                type="submit"
              >
                دخول الآن
              </Button>
            </form>
            {error ? (
              <Alert variant="destructive" className="mt-4 border-red-200 bg-red-50">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-red-700">{error}</AlertDescription>
              </Alert>
            ) : null}
          </CardContent>
        </Card>

        {/* Footer Info */}
        <div className="mt-8 text-center">
          <p className="text-sm text-slate-600">تطبيق موثوق لإدارة الحضانة اليومية</p>
          <div className="mt-4 flex justify-center gap-4 text-2xl">
            <span>👨‍🏫</span>
            <span>👩‍🏫</span>
            <span>👧</span>
            <span>👦</span>
          </div>
        </div>
      </div>
    </main>
  );
}
