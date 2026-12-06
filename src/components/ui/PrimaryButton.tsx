import type { AnchorHTMLAttributes, ButtonHTMLAttributes, MouseEventHandler, ReactNode } from 'react';
import { Link } from 'react-router-dom';

const classes =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:opacity-90 motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:text-slate-950';

type ActionProps = {
  children: ReactNode;
  to?: string;
  href?: string;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  onClick?: MouseEventHandler<HTMLAnchorElement | HTMLButtonElement>;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'onClick' | 'type'> &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'onClick' | 'type'>;

export function PrimaryButton({
  children,
  to,
  href,
  className = '',
  type = 'button',
  ...props
}: ActionProps) {
  const merged = `${classes} ${className}`;
  if (to) {
    return (
      <Link className={merged} to={to} {...(props as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {children}
      </Link>
    );
  }
  if (href) {
    return (
      <a className={merged} href={href} {...(props as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {children}
      </a>
    );
  }
  return (
    <button
      type={type}
      className={merged}
      {...(props as ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {children}
    </button>
  );
}
