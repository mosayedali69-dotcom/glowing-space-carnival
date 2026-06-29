import * as React from 'react';
import { cn } from '@/lib/utils';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, ...props }, ref) => (
  <textarea ref={ref} className={cn('flex min-h-[80px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-offset-white focus-visible:border-slate-400', className)} {...props} />
));
Textarea.displayName = 'Textarea';

export { Textarea };
