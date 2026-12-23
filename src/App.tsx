import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
} from 'firebase/firestore';
import { BookOpen, Cpu, ExternalLink, Search, Wrench } from 'lucide-react';
import { ADMIN_EMAIL, auth, db, googleProvider } from './lib/firebase';
import {
  DEFAULT_COURSE_LESSONS,
  DEFAULT_SERVICES,
  DEFAULT_SHOP_SETTINGS,
  IMAGE_ASSETS,
  MOTHERBOARD_COMPONENTS,
} from './data/defaultData';
import type { CourseLesson, ServiceItem, ShopSettings } from './types';
import { CustomerHeader } from './components/CustomerHeader';
import { MotherboardExplorer } from './components/MotherboardExplorer';
import { RepairCourseSection } from './components/RepairCourseSection';
import { StatusTrackerSection } from './components/StatusTrackerSection';
import { ServiceRatesSection } from './components/ServiceRatesSection';
import { OwnerConsole } from './components/admin/OwnerConsole';
import { Toast, type ToastMessage } from './components/Toast';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

export default function App() {
  const [view, setView] = useState<'public' | 'owner'>('public');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [settings, setSettings] = useState<ShopSettings>(DEFAULT_SHOP_SETTINGS);
  const [courses, setCourses] = useState<CourseLesson[]>(DEFAULT_COURSE_LESSONS);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [hasCloudCourses, setHasCloudCourses] = useState(false);
  const [hasCloudServices, setHasCloudServices] = useState(false);

  const [selectedComponentKey, setSelectedComponentKey] = useState<string>('cpu');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [shopImgFailed, setShopImgFailed] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string, type: 'success' | 'error') => {
    const id = Date.now();
    setToast({ id, text, type });
    window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 4000);
  }, []);

  // Auth listener & admin verification
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }
      if (nextUser.emailVerified && nextUser.email === ADMIN_EMAIL) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }
      try {
        const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
        setIsAdmin(adminSnap.exists() && nextUser.emailVerified);
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  // Load public shop settings, repair course lessons, and service rates once
  const loadPublicData = useCallback(async () => {
    try {
      const [settingsRes, coursesRes, servicesRes] = await Promise.allSettled([
        getDoc(doc(db, 'settings', 'shop')),
        getDocs(query(collection(db, 'courses'), orderBy('order', 'asc'), limit(50))),
        getDocs(query(collection(db, 'services'), orderBy('order', 'asc'), limit(50))),
      ]);

      if (settingsRes.status === 'fulfilled' && settingsRes.value.exists()) {
        setSettings({
          ...DEFAULT_SHOP_SETTINGS,
          ...(settingsRes.value.data() as Partial<ShopSettings>),
        });
      }

      if (coursesRes.status === 'fulfilled' && !coursesRes.value.empty) {
        const loaded = coursesRes.value.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CourseLesson, 'id'>),
        }));
        setCourses(loaded);
        setHasCloudCourses(true);
      } else {
        setCourses(DEFAULT_COURSE_LESSONS);
        setHasCloudCourses(false);
      }

      if (servicesRes.status === 'fulfilled' && !servicesRes.value.empty) {
        const loaded = servicesRes.value.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ServiceItem, 'id'>),
        }));
        setServices(loaded);
        setHasCloudServices(true);
      } else {
        setServices(DEFAULT_SERVICES);
        setHasCloudServices(false);
      }
    } catch (err) {
      console.error('Public data fetch fallback:', err);
    }
  }, []);

  useEffect(() => {
    void loadPublicData();
  }, [loadPublicData]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('সফলভাবে লগইন হয়েছে।', 'success');
    } catch (err) {
      console.error('Sign in failed:', err);
      showToast('Google লগইন বাতিল হয়েছে বা সম্পন্ন হয়নি।', 'error');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setView('public');
      showToast('সফলভাবে লগআউট হয়েছে।', 'success');
    } catch {
      showToast('লগআউট করতে সমস্যা হয়েছে।', 'error');
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleJumpToComponent = (componentKey: string) => {
    setSelectedComponentKey(componentKey);
    scrollToSection('motherboard');
  };

  if (view === 'owner') {
    return (
      <>
        <OwnerConsole
          user={user}
          isAdmin={isAdmin}
          authReady={authReady}
          settings={settings}
          courses={courses}
          hasCloudCourses={hasCloudCourses}
          hasCloudServices={hasCloudServices}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          onBackToPublic={() => setView('public')}
          onSettingsUpdated={setSettings}
          onPublicDataRefresh={loadPublicData}
          onToast={showToast}
        />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F9F7] text-[#0D211B]">
      <CustomerHeader
        shopNameBn={settings.shopNameBn}
        facebookUrl={settings.facebookUrl}
        user={user}
        isAdmin={isAdmin}
        onOpenOwner={() => setView('owner')}
        onNavigate={scrollToSection}
      />

      <main className="flex-1">
        {/* Hero Split */}
        <section id="hero" className="scroll-mt-20 py-10 sm:py-14 lg:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                <div className="space-y-4">
                  <p className="text-xs font-semibold tracking-wide text-[#006A4E]">
                    {settings.shopNameEn} · Android Servicing & Learning
                  </p>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0D211B] leading-[1.15]">
                    {settings.shopNameBn}
                  </h1>
                  <p className="text-base sm:text-lg text-[#4A6058] leading-relaxed max-w-xl">
                    মোবাইলের প্রতিটি কম্পোনেন্টস সম্পর্কে সহজে শিখুন আমাদের ফ্রি রিপেয়ার কোর্সে। আর হাতে-কলমে কাজ, কোর্স আপডেট বা যেকোনো Android ফোন সার্ভিসিংয়ের জন্য সরাসরি চলে আসুন আমাদের Facebook পেইজে।
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToSection('course')}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#004F3A] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>ফ্রি রিপেয়ার কোর্স দেখুন</span>
                  </button>
                  <a
                    href={settings.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#D92626] text-white text-sm font-semibold hover:bg-[#B91C1C] transition-colors whitespace-nowrap"
                  >
                    <span>Facebook পেইজে যান</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <PWAInstallButton variant="banner" />
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[#4A6058]">
                  <span>{settings.openingHours}</span>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => scrollToSection('tracker')}
                    className="inline-flex items-center gap-1 text-[#006A4E] font-semibold hover:underline cursor-pointer"
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>রিপেয়ার স্ট্যাটাস চেক করুন</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-[#D7E2DD] bg-[#0D211B]">
                  {!heroImgFailed ? (
                    <img
                      src={IMAGE_ASSETS.heroWorkbench}
                      alt="Gausia Mobile Phone Service Android repair workbench with microscope and multimeter"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-white p-8 text-center">
                      <Wrench className="w-12 h-12 text-[#FACC15] mb-3" />
                      <p className="font-bold text-lg">{settings.shopNameBn}</p>
                      <p className="text-sm text-white/70 mt-1">{settings.tagline}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Full-width 3-column summary highlight row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => scrollToSection('motherboard')}
                className="bg-white border border-[#D7E2DD] rounded-xl p-5 text-left hover:border-[#006A4E] transition-colors cursor-pointer flex items-start gap-4"
              >
                <div className="w-10 h-10 rounded-lg bg-[#E8F3EF] text-[#006A4E] flex items-center justify-center shrink-0">
                  <Cpu className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0D211B] tabular-nums">
                    {MOTHERBOARD_COMPONENTS.length}টি কম্পোনেন্টস গাইড
                  </p>
                  <p className="text-xs text-[#4A6058] mt-1">
                    আসল মাদারবোর্ডের ওপর ক্লিক করে CPU, PMIC ও Charging IC চিনুন।
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('course')}
                className="bg-white border border-[#D7E2DD] rounded-xl p-5 text-left hover:border-[#D97706] transition-colors cursor-pointer flex items-start gap-4"
              >
                <div className="w-10 h-10 rounded-lg bg-[#FEF8DC] text-[#B45309] flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0D211B] tabular-nums">
                    {courses.length}টি ফ্রি কোর্স পাঠ
                  </p>
                  <p className="text-xs text-[#4A6058] mt-1">
                    বেসিক ডায়াগনস্টিকস, সতর্কতা ও নিজেকে যাচাই করার কুইজসহ।
                  </p>
                </div>
              </button>

              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white border border-[#D7E2DD] rounded-xl p-5 text-left hover:border-[#D92626] transition-colors flex items-start gap-4"
              >
                <div className="w-10 h-10 rounded-lg bg-[#FEECEB] text-[#D92626] flex items-center justify-center shrink-0">
                  <ExternalLink className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0D211B]">সরাসরি Facebook সাপোর্ট</p>
                  <p className="text-xs text-[#4A6058] mt-1">
                    যেকোনো রিপেয়ার প্রশ্ন বা কোর্সের জন্য আমাদের পেইজে মেসেজ দিন।
                  </p>
                </div>
              </a>
            </div>
          </div>
        </section>

        {/* Free Mobile Repair Course */}
        <RepairCourseSection
          lessons={courses}
          facebookUrl={settings.facebookUrl}
          onJumpToComponent={handleJumpToComponent}
        />

        {/* Interactive Android Motherboard Explorer */}
        <MotherboardExplorer
          facebookUrl={settings.facebookUrl}
          selectedKey={selectedComponentKey}
          onSelectKey={setSelectedComponentKey}
        />

        {/* Real-world Shop Bridge to Facebook */}
        <section className="py-12 sm:py-14 bg-[#006A4E] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5">
                <div className="rounded-xl overflow-hidden border border-white/20 bg-[#004F3A] aspect-[4/3]">
                  {!shopImgFailed ? (
                    <img
                      src={IMAGE_ASSETS.screenRepair}
                      alt="Technician carefully fitting Android smartphone display flex cable"
                      referrerPolicy="no-referrer"
                      onError={() => setShopImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Wrench className="w-10 h-10 text-[#FACC15]" />
                    </div>
                  )}
                </div>
              </div>
              <div className="lg:col-span-7 space-y-4">
                <p className="text-xs font-semibold text-[#FACC15]">
                  বাস্তব অভিজ্ঞতা ও বিশ্বস্ত সেবা · Direct Shop Access
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold leading-snug">
                  বেসিক ধারণা পেয়েছেন? এবার সরাসরি আমাদের দোকানের Facebook পেইজে যুক্ত হন
                </h2>
                <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-2xl">
                  প্রতিদিনের মোবাইল রিপেয়ারের আসল কাজ, নতুন টেকনিক্যাল টিপস, ডিসপ্লে/ব্যাটারি দাম জানতে বা আপনার নষ্ট Android ফোনটি সার্ভিসিং করাতে সরাসরি আমাদের Facebook পেইজে ইনবক্স করুন।
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={settings.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#D92626] text-white text-sm font-semibold hover:bg-[#B91C1C] transition-colors whitespace-nowrap"
                  >
                    <span>গাউছিয়া মোবাইল ফোন সার্ভিস — Facebook</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => scrollToSection('tracker')}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white/10 text-white text-sm font-semibold hover:bg-white/20 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>রিপেয়ার স্ট্যাটাস দেখুন</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Public Live Repair Status Tracker */}
        <StatusTrackerSection facebookUrl={settings.facebookUrl} />

        {/* Service Rates & Contact Footer */}
        <ServiceRatesSection services={services} settings={settings} />
      </main>

      <OfflineIndicator />
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
