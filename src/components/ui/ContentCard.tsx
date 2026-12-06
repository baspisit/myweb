import type { PropsWithChildren } from 'react';

type ContentCardPadding = 'none' | 'sm' | 'md' | 'lg';

const paddingClasses: Record<ContentCardPadding, string> = {
  none: 'p-0',
  sm: 'p-5',
  md: 'p-6',
  lg: 'p-8',
};

export function ContentCard({
  children,
  className = '',
  as = 'article',
  interactive = false,
  padding = 'md',
}: PropsWithChildren<{
  className?: string;
  as?: 'article' | 'div' | 'li';
  interactive?: boolean;
  padding?: ContentCardPadding;
}>) {
  const Component = as;
  return (
    <Component
      className={`rounded-card border border-line bg-surface ${paddingClasses[padding]} shadow-card ${
        interactive
          ? 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0'
          : ''
      } ${className}`}
    >
      {children}
    </Component>
  );
}
