import { useState, type FormEvent } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { CheckCircle2, ExternalLink, Search, Smartphone } from 'lucide-react';
import { db } from '../lib/firebase';
import {
  formatBDT,
  ISSUE_CATEGORY_LABELS,
  REPAIR_STATUS_META,
  REPAIR_STATUS_ORDER,
  TICKET_CODE_REGEX,
  type PublicTicket,
} from '../types';

interface StatusTrackerSectionProps {
  facebookUrl: string;
}

export function StatusTrackerSection({ facebookUrl }: StatusTrackerSectionProps) {
  const [codeInput, setCodeInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PublicTicket | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLookup = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = codeInput.trim().toUpperCase();
    setErrorMsg('');
    setNotFound(false);
    setResult(null);

    if (!cleaned || cleaned.length < 4 || cleaned.length > 20 || !TICKET_CODE_REGEX.test(cleaned)) {
      setErrorMsg('সঠিক টোকেন নম্বর দিন (যেমন: GMS-1001)।');
      return;
    }

    setLoading(true);
    try {
      const snap = await getDoc(doc(db, 'publicTickets', cleaned));
      if (!snap.exists()) {
        setNotFound(true);
      } else {
        setResult(snap.data() as PublicTicket);
      }
    } catch (err) {
      console.error('Status lookup error:', err);
      setErrorMsg('স্ট্যাটাস চেক করতে সমস্যা হয়েছে। অনুগ্রহ করে পরে আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  const activeStep = result ? REPAIR_STATUS_META[result.status].stepIndex : -1;

  return (
    <section id="tracker" className="scroll-mt-20 py-14 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-[#D7E2DD] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#006A4E] mb-2">
              লাইভ রিপেয়ার ট্র্যাকার · Customer Status Check
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0D211B]">
              আপনার মোবাইলের রিপেয়ার অবস্থা দেখুন
            </h2>
            <p className="text-sm text-[#4A6058] mt-1.5">
              দোকানের রসিদে দেওয়া টোকেন নম্বরটি লিখুন (যেমন <span className="font-mono font-semibold text-[#0D211B]">GMS-1001</span>)। গোপনীয়তার জন্য কোনো নাম বা ফোন নম্বর এখানে দেখানো হয় না।
            </p>
          </div>

          <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#4A6058] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                placeholder="টোকেন নম্বর লিখুন (যেমন: GMS-1001)"
                maxLength={20}
                className="w-full pl-10 pr-4 py-3 rounded-lg border border-[#D7E2DD] bg-[#FBFDFC] text-sm font-mono text-[#0D211B] placeholder:font-sans placeholder:text-[#6B7F77] focus:outline-none focus:ring-2 focus:ring-[#006A4E] focus:border-[#006A4E]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#004F3A] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {loading ? 'খুঁজছি...' : 'স্ট্যাটাস চেক করুন'}
            </button>
          </form>

          {errorMsg && (
            <p className="text-sm font-medium text-[#D92626] bg-[#FEECEB] px-4 py-2.5 rounded-lg">
              {errorMsg}
            </p>
          )}

          {notFound && (
            <div className="bg-[#FEF8DC] rounded-lg p-4 text-sm text-[#78350F] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span>
                এই টোকেন নম্বরে কোনো রিপেয়ার রেকর্ড পাওয়া যায়নি। নম্বরটি আবার মিলিয়ে দেখুন অথবা আমাদের Facebook পেইজে মেসেজ দিন।
              </span>
              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-[#D92626] hover:underline whitespace-nowrap shrink-0"
              >
                <span>Facebook পেইজ</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {result && (
            <div className="border-t border-[#E6EEEA] pt-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#E8F3EF] text-[#006A4E] flex items-center justify-center shrink-0">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-mono text-[#4A6058]">
                      {result.ticketCode} · {ISSUE_CATEGORY_LABELS[result.issueCategory]}
                    </p>
                    <h3 className="text-lg font-bold text-[#0D211B]">{result.deviceBrandModel}</h3>
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-xs text-[#4A6058]">আনুমানিক খরচ</p>
                  <p className="text-lg font-mono font-bold text-[#006A4E] tabular-nums">
                    {formatBDT(result.estimatedCost)}
                  </p>
                </div>
              </div>

              {/* 6-step Progress Timeline */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                {REPAIR_STATUS_ORDER.map((statusKey, idx) => {
                  const meta = REPAIR_STATUS_META[statusKey];
                  const done = idx <= activeStep;
                  const current = idx === activeStep;
                  return (
                    <div
                      key={statusKey}
                      className={`p-3 rounded-lg border text-center transition-colors ${
                        current
                          ? 'bg-[#E8F3EF] border-[#006A4E]'
                          : done
                          ? 'bg-[#F6F9F7] border-[#006A4E]/40'
                          : 'bg-white border-[#E6EEEA] opacity-60'
                      }`}
                    >
                      <div className="flex justify-center mb-1.5">
                        <CheckCircle2
                          className={`w-4 h-4 ${
                            done ? 'text-[#006A4E]' : 'text-[#94A3B8]'
                          }`}
                        />
                      </div>
                      <p className="text-[11px] font-semibold text-[#0D211B] leading-tight">
                        {meta.labelBn}
                      </p>
                    </div>
                  );
                })}
              </div>

              {result.publicNote && (
                <div className="bg-[#F6F9F7] rounded-lg px-4 py-3 text-sm text-[#4A6058]">
                  <span className="font-semibold text-[#0D211B]">সার্ভিস সেন্টারের নোট: </span>
                  {result.publicNote}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
