import { Menu, X, Smartphone } from 'lucide-react';
import { useState } from 'react';
import type { User } from 'firebase/auth';
import { PWAInstallButton } from './PWAInstallButton';

interface CustomerHeaderProps {
  shopNameBn: string;
  facebookUrl: string;
  user: User | null;
  isAdmin: boolean;
  onOpenOwner: () => void;
  onNavigate: (sectionId: string) => void;
}

export function CustomerHeader({
  shopNameBn,
  facebookUrl,
  user,
  isAdmin,
  onOpenOwner,
  onNavigate,
}: CustomerHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (id: string) => {
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#D7E2DD]">
      {/* Subtle 3px Bangladesh tricolor accent hairline */}
      <div className="h-[3px] w-full flex" aria-hidden="true">
        <div className="flex-[6] bg-[#006A4E]" />
        <div className="flex-[2] bg-[#D92626]" />
        <div className="flex-[2] bg-[#FACC15]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand mark (single-line) */}
        <button
          type="button"
          onClick={() => handleNav('hero')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006A4E] rounded-md"
        >
          <span className="w-8 h-8 rounded-lg bg-[#006A4E] text-[#FACC15] flex items-center justify-center shrink-0">
            <Smartphone className="w-4 h-4" />
          </span>
          <span className="text-[17px] font-bold tracking-tight text-[#0D211B] whitespace-nowrap">
            {shopNameBn}
          </span>
        </button>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A6058]">
          <button
            type="button"
            onClick={() => handleNav('course')}
            className="hover:text-[#006A4E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            রিপেয়ার কোর্স
          </button>
          <button
            type="button"
            onClick={() => handleNav('motherboard')}
            className="hover:text-[#006A4E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            কম্পোনেন্টস
          </button>
          <button
            type="button"
            onClick={() => handleNav('tracker')}
            className="hover:text-[#006A4E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            স্ট্যাটাস ট্র্যাক
          </button>
          <button
            type="button"
            onClick={() => handleNav('rates')}
            className="hover:text-[#006A4E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            সার্ভিস রেট
          </button>
          <a
            href={facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#D92626] hover:text-[#B91C1C] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Facebook পেইজ
          </a>
        </nav>

        {/* Zone 3: 1 primary action + compact install button on mobile */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden xl:block">
            <PWAInstallButton variant="header" />
          </div>
          <button
            type="button"
            onClick={onOpenOwner}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#004F3A] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006A4E] focus-visible:ring-offset-2"
          >
            {user && isAdmin ? 'মালিক প্যানেল' : 'মালিক লগইন'}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="md:hidden w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#D7E2DD] text-[#0D211B] hover:bg-[#E8F3EF] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#D7E2DD] bg-white px-4 py-3 space-y-1">
          <button
            type="button"
            onClick={() => handleNav('course')}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#0D211B] hover:bg-[#E8F3EF] cursor-pointer"
          >
            রিপেয়ার কোর্স
          </button>
          <button
            type="button"
            onClick={() => handleNav('motherboard')}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#0D211B] hover:bg-[#E8F3EF] cursor-pointer"
          >
            মাদারবোর্ড কম্পোনেন্টস
          </button>
          <button
            type="button"
            onClick={() => handleNav('tracker')}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#0D211B] hover:bg-[#E8F3EF] cursor-pointer"
          >
            স্ট্যাটাস ট্র্যাক
          </button>
          <button
            type="button"
            onClick={() => handleNav('rates')}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#0D211B] hover:bg-[#E8F3EF] cursor-pointer"
          >
            সার্ভিস রেট
          </button>
          <a
            href={facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-[#D92626] hover:bg-[#FEECEB]"
          >
            আমাদের Facebook পেইজ
          </a>
          <div className="pt-2 border-t border-[#D7E2DD] space-y-2">
            <div className="flex justify-center">
              <PWAInstallButton variant="banner" />
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenOwner();
              }}
              className="w-full px-4 py-2.5 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#004F3A] cursor-pointer"
            >
              {user && isAdmin ? 'মালিক প্যানেল' : 'মালিক লগইন'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
