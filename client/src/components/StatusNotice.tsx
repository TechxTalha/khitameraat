import { AlertCircle, RefreshCw } from 'lucide-react';

interface StatusNoticeProps {
  variant: 'error' | 'empty';
  title: string;
  message: string;
  onRetry?: () => void;
}

export function StatusNotice({ variant, title, message, onRetry }: StatusNoticeProps) {
  const isError = variant === 'error';

  return (
    <div
      className={`rounded-sm border p-8 text-center ${
        isError
          ? 'border-amber-200 bg-amber-50/75 text-amber-950'
          : 'border-sand-border bg-white text-stone-800'
      }`}
    >
      {isError && (
        <div className="mx-auto mb-3 inline-flex rounded-sm border border-amber-200 bg-amber-100/80 p-2.5 text-amber-700">
          <AlertCircle className="h-5 w-5" />
        </div>
      )}
      <h2 className="font-display text-2xl font-semibold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm opacity-80">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-sm bg-brand-950 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-brand-800"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      )}
    </div>
  );
}
