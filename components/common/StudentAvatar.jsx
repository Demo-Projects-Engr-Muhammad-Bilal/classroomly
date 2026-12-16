import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { initials } from '@/lib/format';
import { cn } from '@/lib/utils';

export default function StudentAvatar({ name, className }) {
  return (
    <Avatar className={cn('size-8', className)}>
      <AvatarFallback className="bg-secondary/40 text-xs font-medium">{initials(name)}</AvatarFallback>
    </Avatar>
  );
}
