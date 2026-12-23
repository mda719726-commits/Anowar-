import { useCallback, useEffect, useState } from 'react';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  BookOpen,
  ClipboardList,
  LayoutDashboard,
  LogIn,
  LogOut,
  Package,
  Settings,
  ShieldAlert,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import {
  formatBDT,
  type CourseLesson,
  type PartItem,
  type RepairTicket,
  type ShopSettings,
} from '../../types';
import { AdminTicketsTab } from './AdminTicketsTab';
import { AdminCoursesTab } from './AdminCoursesTab';
import { AdminPartsTab } from './AdminPartsTab';
import { AdminSettingsTab } from './AdminSettingsTab';

type AdminTab = 'overview' | 'tickets' | 'courses' | 'parts' | 'settings';

interface OwnerConsoleProps {
  user: User | null;
  isAdmin: boolean;
  authReady: boolean;
  settings: ShopSettings;
  courses: CourseLesson[];
  hasCloudCourses: boolean;
  hasCloudServices: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onBackToPublic: () => void;
  onSettingsUpdated: (next: ShopSettings) => void;
  onPublicDataRefresh: () => Promise<void>;
  onToast: (text: string, type: 'success' | 'error') => void;
}

export function OwnerConsole({
  user,
  isAdmin,
  authReady,
  settings,
  courses,
  hasCloudCourses,
  hasCloudServices,
  onSignIn,
  onSignOut,
  onBackToPublic,
  onSettingsUpdated,
  onPublicDataRefresh,
  onToast,
}: OwnerConsoleProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [tickets, setTickets] = useState<RepairTicket[]>([]);
  const [parts, setParts] = useState<PartItem[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  const loadAdminData = useCallback(async () => {
    if (!authReady || !user || !isAdmin) return;
    setLoadingData(true);
    try {
      const [tSnap, pSnap] = await Promise.all([
        getDocs(query(collection(db, 'tickets'), orderBy('updatedAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'parts'), limit(100))),
      ]);
      setTickets(tSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RepairTicket, 'id'>) })));
      setParts(pSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PartItem, 'id'>) })));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'tickets');
    } finally {
      setLoadingData(false);
    }
  }, [authReady, user, isAdmin]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  // Auth gate
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F6F9F7] flex items-center justify-center p-6">
        <p className="text-sm font-medium text-[#4A6058]">লগইন অবস্থা যাচাই করা হচ্ছে...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F6F9F7] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-[#D7E2DD] rounded-xl p-8 text-center space-y-5">
          <div className="h-[3px] w-24 mx-auto flex rounded-full overflow-hidden">
            <div className="flex-1 bg-[#006A4E]" />
            <div className="flex-1 bg-[#D92626]" />
            <div className="flex-1 bg-[#FACC15]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#0D211B]">{settings.shopNameBn}</h1>
            <p className="text-sm text-[#4A6058] mt-1">মালিক ও টেকনিশিয়ান অ্যাডমিন প্যানেল</p>
          </div>
          <p className="text-sm text-[#4A6058] leading-relaxed">
            রিপেয়ার টিকিট, প্রিন্ট মেমো, কোর্স কনটেন্ট, পার্টস স্টক এবং দোকানের Facebook লিংক পরিবর্তন করতে অনুমোদিত Google অ্যাকাউন্ট দিয়ে লগইন করুন।
          </p>
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={onSignIn}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#004F3A] transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Google দিয়ে মালিক লগইন</span>
            </button>
            <button
              type="button"
              onClick={onBackToPublic}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-[#D7E2DD] text-sm font-semibold text-[#0D211B] hover:bg-[#F0F5F2] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>কাস্টমার অংশে ফিরে যান</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#F6F9F7] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-[#D7E2DD] rounded-xl p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#FEECEB] text-[#D92626] flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-[#0D211B]">অ্যাক্সেস অনুমোদিত নয়</h2>
          <p className="text-sm text-[#4A6058]">
            আপনি <strong className="font-mono">{user.email}</strong> অ্যাকাউন্টে লগইন আছেন, তবে এই অ্যাকাউন্টটি মালিক প্যানেলের জন্য অনুমোদিত নয়।
          </p>
          <div className="flex gap-2 justify-center pt-2">
            <button
              type="button"
              onClick={onSignOut}
              className="px-4 py-2 rounded-lg bg-[#D92626] text-white text-sm font-semibold cursor-pointer"
            >
              লগআউট
            </button>
            <button
              type="button"
              onClick={onBackToPublic}
              className="px-4 py-2 rounded-lg border border-[#D7E2DD] text-sm font-semibold text-[#0D211B] cursor-pointer"
            >
              কাস্টমার অংশ
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activeCount = tickets.filter((t) => t.status !== 'delivered' && t.status !== 'ready').length;
  const readyCount = tickets.filter((t) => t.status === 'ready').length;
  const lowStockCount = parts.filter((p) => p.quantity <= p.minStock).length;
  const totalRevenue = tickets.reduce(
    (sum, t) => sum + (t.status === 'delivered' ? (t.finalCost > 0 ? t.finalCost : t.estimatedCost) : t.advancePaid),
    0
  );

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'ওভারভিউ', icon: LayoutDashboard },
    { id: 'tickets', label: 'রিপেয়ার টিকিট', icon: ClipboardList },
    { id: 'courses', label: 'কোর্স ও রেট', icon: BookOpen },
    { id: 'parts', label: 'পার্টস স্টক', icon: Package },
    { id: 'settings', label: 'দোকান ও Facebook', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F6F9F7] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-[#0D211B] text-white flex flex-col shrink-0">
        <div className="p-5 border-b border-white/10">
          <p className="text-xs font-mono text-[#FACC15]">Owner Admin Console</p>
          <h1 className="text-lg font-bold mt-1 leading-snug">{settings.shopNameBn}</h1>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#006A4E] text-white'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto p-4 border-t border-white/10 space-y-2 hidden lg:block">
          <button
            type="button"
            onClick={onBackToPublic}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-white/10 text-white text-xs font-semibold hover:bg-white/20 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>কাস্টমার অংশ দেখুন</span>
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-white/75 text-xs font-medium hover:text-white cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>লগআউট ({user.email})</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-[#D7E2DD] px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <p className="text-sm font-semibold text-[#0D211B] truncate">
            {settings.shopNameBn} / {navItems.find((n) => n.id === tab)?.label}
          </p>
          <div className="flex items-center gap-2 shrink-0 lg:hidden">
            <button
              type="button"
              onClick={onBackToPublic}
              className="px-3 py-1.5 rounded-lg border border-[#D7E2DD] text-xs font-semibold text-[#0D211B] whitespace-nowrap cursor-pointer"
            >
              কাস্টমার ভিউ
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="px-3 py-1.5 rounded-lg bg-[#FEECEB] text-[#D92626] text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              লগআউট
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 flex-1 max-w-6xl w-full">
          {loadingData && tab === 'overview' ? (
            <p className="text-sm text-[#4A6058]">তথ্য লোড হচ্ছে...</p>
          ) : tab === 'overview' ? (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-[#0D211B]">আজকের সংক্ষিপ্ত চিত্র</h2>
                <p className="text-sm text-[#4A6058] mt-1">
                  রিপেয়ার কাজ, রেডি ফোন, স্টক এবং মোট সংগৃহীত টাকা।
                </p>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-[#D7E2DD] rounded-xl p-5">
                  <p className="text-xs font-medium text-[#4A6058]">চলমান রিপেয়ার</p>
                  <p className="text-2xl font-mono font-bold text-[#0D211B] mt-2 tabular-nums">
                    {activeCount}
                  </p>
                </div>
                <div className="bg-white border border-[#D7E2DD] rounded-xl p-5">
                  <p className="text-xs font-medium text-[#4A6058]">ডেলিভারির জন্য প্রস্তুত</p>
                  <p className="text-2xl font-mono font-bold text-[#006A4E] mt-2 tabular-nums">
                    {readyCount}
                  </p>
                </div>
                <div className="bg-white border border-[#D7E2DD] rounded-xl p-5">
                  <p className="text-xs font-medium text-[#4A6058]">কম স্টক পার্টস</p>
                  <p className="text-2xl font-mono font-bold text-[#D92626] mt-2 tabular-nums">
                    {lowStockCount}
                  </p>
                </div>
                <div className="bg-white border border-[#D7E2DD] rounded-xl p-5">
                  <p className="text-xs font-medium text-[#4A6058]">মোট জমা / বিল</p>
                  <p className="text-2xl font-mono font-bold text-[#B45309] mt-2 tabular-nums">
                    {formatBDT(totalRevenue)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={() => setTab('tickets')}
                  className="bg-white border border-[#D7E2DD] rounded-xl p-5 text-left hover:border-[#006A4E] transition-colors cursor-pointer"
                >
                  <h3 className="font-bold text-[#0D211B]">নতুন রিপেয়ার টিকিট তৈরি করুন</h3>
                  <p className="text-xs text-[#4A6058] mt-1">কাস্টমারের ফোন রিসিভ ও প্রিন্ট মেমো।</p>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('courses')}
                  className="bg-white border border-[#D7E2DD] rounded-xl p-5 text-left hover:border-[#006A4E] transition-colors cursor-pointer"
                >
                  <h3 className="font-bold text-[#0D211B]">মোবাইল রিপেয়ার কোর্স আপডেট</h3>
                  <p className="text-xs text-[#4A6058] mt-1">নতুন পাঠ বা কম্পোনেন্টস গাইড যোগ করুন।</p>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('settings')}
                  className="bg-white border border-[#D7E2DD] rounded-xl p-5 text-left hover:border-[#D92626] transition-colors cursor-pointer"
                >
                  <h3 className="font-bold text-[#D92626]">Facebook পেইজ লিংক সেট করুন</h3>
                  <p className="text-xs text-[#4A6058] mt-1">বর্তমান লিংক: {settings.facebookUrl}</p>
                </button>
              </div>
            </div>
          ) : tab === 'tickets' ? (
            <AdminTicketsTab
              tickets={tickets}
              ownerUid={user.uid}
              settings={settings}
              onToast={onToast}
              onRefresh={loadAdminData}
            />
          ) : tab === 'courses' ? (
            <AdminCoursesTab
              lessons={courses}
              hasCloudCourses={hasCloudCourses}
              hasCloudServices={hasCloudServices}
              onToast={onToast}
              onRefresh={async () => {
                await onPublicDataRefresh();
              }}
            />
          ) : tab === 'parts' ? (
            <AdminPartsTab
              parts={parts}
              ownerUid={user.uid}
              onToast={onToast}
              onRefresh={loadAdminData}
            />
          ) : (
            <AdminSettingsTab
              settings={settings}
              onToast={onToast}
              onSaved={(next) => {
                onSettingsUpdated(next);
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}
