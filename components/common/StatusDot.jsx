import { cn } from '@/lib/utils';

const tones = {
  success: { dot: 'bg-success', text: 'text-success' },
  destructive: { dot: 'bg-destructive', text: 'text-destructive' },
  neutral: { dot: 'bg-success', text: 'text-foreground' },
  muted: { dot: 'bg-muted-foreground/50', text: 'text-muted-foreground' },
};

export default function StatusDot({ tone = 'neutral', children, className }) {
  const style = tones[tone];
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-sm', style.text, className)}>
      <span className={cn('size-1.5 rounded-full', style.dot)} aria-hidden="true" />
      {children}
    </span>
  );
}
