import type { PropsWithChildren } from 'react';

export function Badge({
  children,
  tone = 'accent',
  className = '',
}: PropsWithChildren<{ tone?: 'accent' | 'brand' | 'neutral'; className?: string }>) {
  const tones = {
    accent: 'bg-accent/10 text-accent',
    brand: 'bg-brand/10 text-brand',
    neutral: 'bg-canvas text-muted ring-1 ring-inset ring-line',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold leading-snug ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
