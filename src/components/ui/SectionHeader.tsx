import type { ReactNode } from 'react';

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end sm:gap-8">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            <span aria-hidden="true" className="h-0.5 w-4 rounded-full bg-accent" />
            <span>{eyebrow}</span>
          </p>
        )}
        <h2
          className={`${
            eyebrow ? 'mt-3' : ''
          } text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-3xl lg:text-[2.125rem] lg:leading-[1.2]`}
        >
          {title}
        </h2>
        {description && (
          <p className="mt-3 text-base leading-7 text-muted sm:text-[1.0625rem]">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
