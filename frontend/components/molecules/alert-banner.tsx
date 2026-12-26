import { AlertCircle, CheckCircle2, RefreshCw, X } from 'lucide-react';
import { Button } from '@/components/atoms';

interface AlertBannerProps {
  variant: 'success' | 'error';
  title?: string;
  message: string;
  onDismiss?: () => void;
  onRetry?: () => void;
}

/**
 * Molecule: Reusable status notification and error alert banner.
 */
export function AlertBanner({
  variant,
  title,
  message,
  onDismiss,
  onRetry,
}: AlertBannerProps) {
  if (variant === 'success') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex items-center justify-between gap-3 rounded-md border border-[#BFE7CA] bg-[#ECFBF2] px-4 py-3 text-sm text-[#046D31]"
      >
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#046D31]" />
          <span className="font-medium">{message}</span>
        </div>
        {onDismiss && (
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={onDismiss}
            className="rounded-md p-1 text-[#046D31] hover:bg-[#EEF9F0]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      role="alert"
      className="flex flex-col items-start justify-between gap-4 rounded-md border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
        <div>
          {title && (
            <h3 className="text-sm font-semibold text-red-800">{title}</h3>
          )}
          <p className={title ? 'mt-1 text-sm text-red-700' : 'text-sm text-red-700'}>
            {message}
          </p>
        </div>
      </div>
      {onRetry && (
        <Button
          type="button"
          variant="outline"
          onClick={onRetry}
          className="shrink-0 border-red-300 text-red-700 hover:bg-red-100"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Try Again</span>
        </Button>
      )}
    </div>
  );
}
