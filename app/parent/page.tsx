import { Suspense } from 'react';
import ParentClient from './ParentClient';

export default function ParentPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center">جارٍ التحميل...</div>}>
      <ParentClient />
    </Suspense>
  );
}
