import { Button } from '@/components/ui/button';
import { pluralize } from '@/lib/format';

export default function SaveBar({ marked, total, unsavedCount, saving, disabled, onDiscard, onSave }) {
  return (
    <div className="sticky bottom-4 z-20 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card/95 px-4 py-3 shadow-lg backdrop-blur">
      <p className="text-sm">
        <span className="font-medium tabular-nums">
          {marked} of {total}
        </span>
        <span className="text-muted-foreground"> marked</span>
        {unsavedCount > 0 && (
          <span className="text-muted-foreground"> · {pluralize(unsavedCount, 'unsaved change')}</span>
        )}
      </p>
      <div className="flex gap-2">
        {unsavedCount > 0 && (
          <Button variant="ghost" disabled={saving} onClick={onDiscard}>
            Discard
          </Button>
        )}
        <Button disabled={disabled || unsavedCount === 0 || saving} onClick={onSave}>
          {saving ? 'Saving…' : 'Save attendance'}
        </Button>
      </div>
    </div>
  );
}
