import { cn } from '@/lib/utils';

export function Panel({ title, description, className, children }) {
  return (
    <section className={cn('min-w-0 rounded-lg border bg-card p-5', className)}>
      <h2 className="text-sm font-semibold">{title}</h2>
      {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
      {children}
    </section>
  );
}

export function EmptyChart({ children }) {
  return <div className="grid h-56 place-items-center text-sm text-muted-foreground">{children}</div>;
}
