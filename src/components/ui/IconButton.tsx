import { forwardRef, type ButtonHTMLAttributes } from 'react';

export const IconButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(
  function IconButton({ className = '', type = 'button', ...props }, ref) {
    return (
      <button
        ref={ref}
        type={type}
        className={`inline-flex size-10 items-center justify-center rounded-control border border-line bg-surface text-muted shadow-sm transition hover:border-accent hover:text-accent ${className}`}
        {...props}
      />
    );
  },
);
