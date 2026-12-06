import type { ReactNode } from 'react';
import { Container } from './Container';

export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
}: {
  title: string;
  description?: string;
  eyebrow?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="relative isolate overflow-hidden border-b border-line/80 bg-surface py-10 sm:py-14">
      {/* Subtle scientific grid + radial accent backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgb(var(--color-line)/0.28)_1px,transparent_1px),linear-gradient(to_bottom,rgb(var(--color-line)/0.28)_1px,transparent_1px)] bg-[size:36px_36px] [mask-image:radial-gradient(ellipse_75%_85%_at_80%_15%,#000_20%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-28 size-80 rounded-full bg-accent/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -left-24 size-72 rounded-full bg-brand/5 blur-3xl dark:bg-brand/10"
      />

      <Container>
        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-end sm:gap-8">
          <div className="max-w-3xl">
            {eyebrow && (
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                <span aria-hidden="true" className="h-0.5 w-4 rounded-full bg-accent" />
                <span>{eyebrow}</span>
              </p>
            )}
            <h1
              className={`${
                eyebrow ? 'mt-3' : ''
              } text-3xl font-semibold tracking-[-0.025em] text-ink sm:text-4xl lg:text-[2.75rem] lg:leading-[1.15]`}
            >
              {title}
            </h1>
            {description && (
              <p className="mt-3.5 max-w-2xl text-base leading-7 text-muted sm:text-lg">
                {description}
              </p>
            )}
          </div>
          {actions && <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div>}
        </div>
      </Container>
    </header>
  );
}
