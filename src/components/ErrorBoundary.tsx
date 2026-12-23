import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    let readable = error.message || 'একটি অপ্রত্যাশিত সমস্যা হয়েছে।';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed?.error) {
        readable = `ডেটাবেস সমস্যা: ${parsed.error}`;
      }
    } catch {
      // keep raw message
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('ErrorBoundary caught:', error, info);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F9F7] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#D7E2DD] rounded-xl p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#FEECEB] text-[#D92626] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-[#0D211B]">কিছু একটা সমস্যা হয়েছে</h2>
            <p className="text-sm text-[#4A6058] break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#004F3A] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>পুনরায় লোড করুন</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
