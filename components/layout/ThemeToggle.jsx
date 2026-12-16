'use client';

import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/lib/utils';

export default function ThemeToggle({ withLabel = false, className }) {
  const { theme, toggleTheme } = useTheme();
  const label = theme === 'dark' ? 'Light theme' : 'Dark theme';
  const Icon = theme === 'dark' ? Sun : Moon;

  return (
    <Button
      type="button"
      variant="ghost"
      size={withLabel ? 'sm' : 'icon'}
      className={cn(
        'text-muted-foreground hover:text-foreground',
        withLabel && 'sidebar-item w-full justify-start gap-3 px-3',
        className,
      )}
      onClick={toggleTheme}
      aria-label={`Switch to ${label.toLowerCase()}`}
      title={`Switch to ${label.toLowerCase()}`}
    >
      <Icon />
      {withLabel && <span className="sidebar-text">{label}</span>}
    </Button>
  );
}
