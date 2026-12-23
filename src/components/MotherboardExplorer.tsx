import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Cpu, ExternalLink, Wrench } from 'lucide-react';
import { IMAGE_ASSETS, MOTHERBOARD_COMPONENTS } from '../data/defaultData';
import type { MotherboardComponentInfo } from '../types';

interface MotherboardExplorerProps {
  facebookUrl: string;
  selectedKey: string;
  onSelectKey: (key: string) => void;
}

export function MotherboardExplorer({
  facebookUrl,
  selectedKey,
  onSelectKey,
}: MotherboardExplorerProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const selected: MotherboardComponentInfo =
    MOTHERBOARD_COMPONENTS.find((c) => c.key === selectedKey) || MOTHERBOARD_COMPONENTS[0];

  const getPinClasses = (color: MotherboardComponentInfo['color'], active: boolean) => {
    if (active) {
      if (color === 'red') return 'bg-[#D92626] text-white ring-4 ring-[#D92626]/30 scale-110 z-20';
      if (color === 'yellow') return 'bg-[#FACC15] text-[#0D211B] ring-4 ring-[#FACC15]/40 scale-110 z-20';
      return 'bg-[#006A4E] text-white ring-4 ring-[#006A4E]/35 scale-110 z-20';
    }
    if (color === 'red') return 'bg-[#D92626]/95 text-white hover:scale-105 z-10';
    if (color === 'yellow') return 'bg-[#FACC15]/95 text-[#0D211B] hover:scale-105 z-10';
    return 'bg-[#006A4E]/95 text-white hover:scale-105 z-10';
  };

  return (
    <section id="motherboard" className="scroll-mt-20 py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#006A4E] mb-2">
              ইন্টারেক্টিভ হার্ডওয়্যার গাইড · Android PCB Lab
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0D211B]">
              মাদারবোর্ডের যেকোনো কম্পোনেন্টে ক্লিক করে কাজ জানুন
            </h2>
            <p className="text-sm sm:text-base text-[#4A6058] mt-2">
              CPU, PMIC, Charging IC, Display Connector থেকে শুরু করে ক্যামেরা ও অডিও — প্রতিটি অংশের সাধারণ সমস্যা ও প্রাথমিক চেকিং টিপস দেখুন।
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#4A6058]">
            <span>সবুজ: মূল কন্ট্রোল ও সিগন্যাল</span>
            <span aria-hidden="true">·</span>
            <span>লাল: পাওয়ার ও চার্জিং ইনপুট</span>
            <span aria-hidden="true">·</span>
            <span>হলুদ: স্টোরেজ ও IC</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Stage: Interactive Motherboard Canvas (7 cols) */}
          <div className="lg:col-span-7 bg-white border border-[#D7E2DD] rounded-xl p-4 sm:p-5 flex flex-col">
            <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden bg-[#132A23]">
              {!imgFailed ? (
                <img
                  src={IMAGE_ASSETS.motherboardCloseup}
                  alt="Android smartphone PCB motherboard closeup for interactive learning"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover select-none"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-white/80 p-6 text-center">
                  <Cpu className="w-12 h-12 text-[#FACC15] mb-3" />
                  <p className="text-sm font-medium">Android মাদারবোর্ড ডায়াগ্রাম লোড হচ্ছে না</p>
                  <p className="text-xs text-white/60 mt-1">নিচের বাটনগুলো থেকে কম্পোনেন্ট বেছে নিন</p>
                </div>
              )}

              {/* Subtle edge vignette for button legibility */}
              <div className="pointer-events-none absolute inset-0 bg-black/15" />

              {/* Clickable Hotspots */}
              {MOTHERBOARD_COMPONENTS.map((comp) => {
                const isActive = comp.key === selected.key;
                return (
                  <button
                    key={comp.key}
                    type="button"
                    onClick={() => onSelectKey(comp.key)}
                    style={{ left: `${comp.x}%`, top: `${comp.y}%` }}
                    aria-label={`${comp.nameBn} (${comp.nameEn})`}
                    aria-pressed={isActive}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 px-2 py-1 rounded-md text-[11px] font-mono font-semibold shadow-md border border-white/70 transition-all duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${getPinClasses(
                      comp.color,
                      isActive
                    )}`}
                  >
                    {comp.shortLabel}
                  </button>
                );
              })}
            </div>

            {/* Quick selector row below board for easy mobile tapping */}
            <div className="mt-4 pt-4 border-t border-[#E6EEEA] flex flex-wrap gap-2">
              {MOTHERBOARD_COMPONENTS.map((comp) => {
                const active = comp.key === selected.key;
                return (
                  <button
                    key={comp.key}
                    type="button"
                    onClick={() => onSelectKey(comp.key)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#006A4E] text-white'
                        : 'bg-[#F0F5F2] text-[#0D211B] hover:bg-[#E0ECE6]'
                    }`}
                  >
                    {comp.shortLabel} · {comp.nameBn.split(' ')[0]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Deck: Component Detail Panel (5 cols) */}
          <div className="lg:col-span-5 bg-white border border-[#D7E2DD] rounded-xl p-6 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div>
                <p className="text-xs font-mono text-[#006A4E] font-medium">
                  {selected.shortLabel} · {selected.nameEn}
                </p>
                <h3 className="text-2xl font-bold text-[#0D211B] mt-1">{selected.nameBn}</h3>
                <p className="text-sm text-[#4A6058] mt-2 leading-relaxed">{selected.role}</p>
              </div>

              <div className="pt-4 border-t border-[#E6EEEA]">
                <h4 className="text-sm font-semibold text-[#0D211B] flex items-center gap-2 mb-2.5">
                  <AlertTriangle className="w-4 h-4 text-[#D92626]" />
                  <span>সাধারণ যেসব সমস্যা দেখা যায়</span>
                </h4>
                <ul className="space-y-1.5 text-sm text-[#4A6058]">
                  {selected.commonFaults.map((fault) => (
                    <li key={fault} className="flex items-start gap-2">
                      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#D92626] shrink-0" />
                      <span>{fault}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[#E6EEEA]">
                <h4 className="text-sm font-semibold text-[#0D211B] flex items-center gap-2 mb-2">
                  <Wrench className="w-4 h-4 text-[#006A4E]" />
                  <span>প্রাথমিক চেক করার নিয়ম</span>
                </h4>
                <p className="text-sm text-[#4A6058] leading-relaxed">{selected.basicCheck}</p>
              </div>

              <div className="bg-[#FEF8DC] rounded-lg p-3.5 text-sm text-[#78350F] flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                <p className="leading-snug">
                  <span className="font-semibold">সতর্কতা: </span>
                  {selected.safetyTip}
                </p>
              </div>
            </div>

            <a
              href={facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#D92626] text-white text-sm font-semibold hover:bg-[#B91C1C] transition-colors whitespace-nowrap"
            >
              <span>এই পার্টসের সার্ভিস বা কোর্সের জন্য Facebook পেইজে আসুন</span>
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
