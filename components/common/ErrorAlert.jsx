import { CircleAlert } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

export default function ErrorAlert({ message, onRetry, className }) {
  if (!message) return null;
  return (
    <Alert variant="destructive" className={className}>
      <CircleAlert className="size-4" />
      <AlertDescription className="flex items-center justify-between gap-3">
        {message}
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            Try again
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}
