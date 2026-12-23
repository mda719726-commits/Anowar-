import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'banner';
}

export function PWAInstallButton({ variant = 'header' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      {variant === 'banner' ? (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#FACC15] text-[#0D211B] text-sm font-bold hover:bg-[#EAB308] transition-colors whitespace-nowrap cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>মোবাইলে অ্যাপ ইনস্টল করুন</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#006A4E] text-[#006A4E] text-xs sm:text-sm font-semibold hover:bg-[#E8F3EF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>অ্যাপ ইনস্টল</span>
        </button>
      )}

      {showGuide && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#D7E2DD] rounded-xl max-w-sm w-full p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-lg bg-[#006A4E] text-[#FACC15] flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-[#0D211B]">অ্যাপ হিসেবে ইনস্টল করুন</h3>
                  <p className="text-xs text-[#4A6058]">গাউছিয়া মোবাইল ফোন সার্ভিস</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close"
                className="p-1 rounded-lg hover:bg-[#F0F5F2] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2 text-sm text-[#4A6058] list-decimal list-inside leading-relaxed">
                <li>
                  Safari ব্রাউজারের নিচের <strong className="text-[#0D211B]">Share</strong> বাটনে চাপ দিন।
                </li>
                <li>
                  নিচে স্ক্রল করে <strong className="text-[#0D211B]">Add to Home Screen</strong> নির্বাচন করুন।
                </li>
                <li>
                  উপরের <strong className="text-[#0D211B]">Add</strong> বাটনে চাপ দিলেই অ্যাপ আইকন চলে আসবে।
                </li>
              </ol>
            ) : (
              <ol className="space-y-2 text-sm text-[#4A6058] list-decimal list-inside leading-relaxed">
                <li>
                  Android Chrome ব্রাউজারে এই অ্যাপটি খুলুন এবং উপরের ডানদিকের{' '}
                  <strong className="text-[#0D211B]">⋮ (তিন ডট)</strong> মেনুতে চাপ দিন।
                </li>
                <li>
                  <strong className="text-[#0D211B]">Install app</strong> অথবা{' '}
                  <strong className="text-[#0D211B]">Add to Home screen</strong> নির্বাচন করুন।
                </li>
                <li>
                  <strong className="text-[#0D211B]">Install</strong> চাপলেই ফোনে আসল অ্যাপের মতো সেভ হয়ে যাবে এবং অফলাইনেও কোর্স পড়া যাবে।
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#004F3A] cursor-pointer"
            >
              বুঝেছি
            </button>
          </div>
        </div>
      )}
    </>
  );
}
