import { Component, type ErrorInfo, type ReactNode } from 'react';
import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { ROUTES } from '@/app/routes';

interface ErrorFallbackProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export function ErrorFallback({
  title = 'Something went wrong',
  message = 'An unexpected error occurred while loading this page. Try reloading, or return to the home page.',
  onRetry,
}: ErrorFallbackProps) {
  const handleReload = () => {
    if (onRetry) {
      onRetry();
      return;
    }
    window.location.reload();
  };

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="flex min-h-[60vh] items-center justify-center bg-canvas px-4 py-16 text-ink"
    >
      <div className="w-full max-w-lg rounded-card border border-line bg-surface p-8 text-center shadow-card">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
          Application Error
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">{title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">{message}</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleReload}
            className="inline-flex items-center justify-center rounded-control bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand dark:text-slate-950"
          >
            Reload page
          </button>
          <a
            href={ROUTES.home}
            className="inline-flex items-center justify-center rounded-control border border-line bg-canvas px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Return home
          </a>
        </div>
      </div>
    </div>
  );
}

export function RouteErrorBoundary() {
  const error = useRouteError();

  if (isRouteErrorResponse(error)) {
    const title = error.status === 404 ? 'Page not found' : `Error ${error.status}`;
    const message =
      error.statusText ||
      (error.status === 404
        ? 'The requested page could not be found.'
        : 'An unexpected routing error occurred.');
    return <ErrorFallback title={title} message={message} />;
  }

  const message =
    error instanceof Error && error.message
      ? error.message
      : 'An unexpected error occurred while rendering this route.';

  return <ErrorFallback message={message} />;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error('Uncaught application error:', error, info);
    }
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      return (
        <ErrorFallback
          message={
            this.state.error?.message ||
            'An unexpected error occurred while displaying this page.'
          }
        />
      );
    }

    return this.props.children;
  }
}
