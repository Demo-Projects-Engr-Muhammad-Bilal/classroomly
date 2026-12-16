import { cn } from '@/lib/utils';

export default function EmptyState({ children, className }) {
  return (
    <p className={cn('grid h-32 place-items-center px-4 text-center text-sm text-muted-foreground', className)}>
      {children}
    </p>
  );
}
