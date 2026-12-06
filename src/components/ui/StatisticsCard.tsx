import { ArrowUpRightIcon } from '@heroicons/react/20/solid';
import type { ComponentType, SVGProps } from 'react';
import { Link } from 'react-router-dom';

export function StatisticsCard({
  icon: Icon,
  label,
  value,
  to,
}: {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  label: string;
  value: number | string;
  to?: string;
}) {
  const content = (
    <>
      <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent ring-1 ring-inset ring-accent/15 transition-colors group-hover:bg-accent/15">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <strong className="block text-2xl font-semibold tracking-tight text-ink tabular-nums sm:text-[1.75rem]">
          {value}
        </strong>
        <span className="mt-0.5 block truncate text-sm font-medium text-muted">{label}</span>
      </span>
      {to && (
        <ArrowUpRightIcon
          aria-hidden="true"
          className="size-4 shrink-0 text-muted/60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent motion-reduce:transition-none"
        />
      )}
    </>
  );

  return to ? (
    <Link
      className="group flex h-full items-center gap-4 p-5 transition-colors hover:bg-canvas/70 sm:p-6"
      to={to}
    >
      {content}
    </Link>
  ) : (
    <div className="flex h-full items-center gap-4 p-5 sm:p-6">{content}</div>
  );
}
