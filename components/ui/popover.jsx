'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

const PopoverContext = React.createContext(null);

function Popover({ children, open: controlledOpen, onOpenChange }) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = onOpenChange ?? setUncontrolledOpen;
  const rootRef = React.useRef(null);

  React.useEffect(() => {
    if (!open) return undefined;
    function handlePointerDown(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, setOpen]);

  return (
    <PopoverContext.Provider value={{ open, setOpen }}>
      <div ref={rootRef} className="relative">
        {children}
      </div>
    </PopoverContext.Provider>
  );
}

const PopoverTrigger = React.forwardRef(({ asChild, children, onClick, ...props }, ref) => {
  const context = React.useContext(PopoverContext);
  if (!context) throw new Error('PopoverTrigger must be used inside Popover.');
  const triggerProps = {
    ...props,
    ref,
    type: props.type || 'button',
    'aria-haspopup': 'dialog',
    'aria-expanded': context.open,
    onClick: (event) => {
      onClick?.(event);
      if (!event.defaultPrevented) context.setOpen(!context.open);
    },
  };
  if (asChild) return React.cloneElement(React.Children.only(children), triggerProps);
  return <button {...triggerProps}>{children}</button>;
});
PopoverTrigger.displayName = 'PopoverTrigger';

const PopoverContent = React.forwardRef(({ className, align = 'center', ...props }, ref) => {
  const context = React.useContext(PopoverContext);
  if (!context) throw new Error('PopoverContent must be used inside Popover.');
  if (!context.open) return null;
  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="false"
      data-align={align}
      className={cn(
        'absolute top-full z-50 mt-2 rounded-lg border bg-popover p-3 text-popover-foreground shadow-md',
        align === 'end' ? 'right-0' : align === 'start' ? 'left-0' : 'left-1/2 -translate-x-1/2',
        className,
      )}
      {...props}
    />
  );
});
PopoverContent.displayName = 'PopoverContent';

export { Popover, PopoverTrigger, PopoverContent };
