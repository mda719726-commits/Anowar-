import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  type: 'success' | 'error';
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;
  const isSuccess = toast.type === 'success';
  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm w-full px-4 pointer-events-none">
      <div
        role="status"
        className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-lg border shadow-sm text-sm font-medium ${
          isSuccess
            ? 'bg-[#006A4E] text-white border-[#004F3A]'
            : 'bg-[#D92626] text-white border-[#B91C1C]'
        }`}
      >
        {isSuccess ? (
          <CheckCircle2 className="w-4 h-4 shrink-0 text-[#FACC15]" />
        ) : (
          <AlertCircle className="w-4 h-4 shrink-0 text-white" />
        )}
        <span className="flex-1 leading-snug">{toast.text}</span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close notification"
          className="p-1 rounded hover:bg-white/15 transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
