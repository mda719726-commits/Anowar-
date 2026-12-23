import type { Timestamp } from 'firebase/firestore';

export type RepairStatus =
  | 'received'
  | 'diagnosing'
  | 'waiting_parts'
  | 'repairing'
  | 'ready'
  | 'delivered';

export type IssueCategory =
  | 'display'
  | 'battery'
  | 'charging'
  | 'audio'
  | 'software'
  | 'motherboard'
  | 'other';

export type CourseCategory =
  | 'hardware'
  | 'power'
  | 'display'
  | 'software'
  | 'tools'
  | 'ic';

export type CourseLevel = 'beginner' | 'intermediate' | 'advanced';

export type ServiceCategory =
  | 'display'
  | 'battery'
  | 'charging'
  | 'audio'
  | 'software'
  | 'motherboard';

export type PartCategory =
  | 'display'
  | 'battery'
  | 'charging'
  | 'ic'
  | 'audio'
  | 'glass'
  | 'other';

export interface ShopSettings {
  shopNameBn: string;
  shopNameEn: string;
  tagline: string;
  facebookUrl: string;
  phone: string;
  whatsapp?: string;
  address: string;
  openingHours: string;
  ownerNote?: string;
  updatedAt?: Timestamp;
}

export interface CourseLesson {
  id: string;
  order: number;
  titleBn: string;
  titleEn: string;
  category: CourseCategory;
  level: CourseLevel;
  componentKey: string;
  summary: string;
  explanation: string;
  symptoms: string[];
  checkSteps: string[];
  safetyTip: string;
  quizQuestion: string;
  quizOptions: string[];
  quizAnswerIndex: number;
  durationMin: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ServiceItem {
  id: string;
  order: number;
  nameBn: string;
  nameEn: string;
  category: ServiceCategory;
  priceMin: number;
  priceMax: number;
  estimatedTime: string;
  warranty: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface RepairTicket {
  id: string;
  ticketCode: string;
  customerName: string;
  customerPhone: string;
  deviceBrandModel: string;
  imeiOrSerial?: string;
  issueCategory: IssueCategory;
  problemDescription: string;
  status: RepairStatus;
  estimatedCost: number;
  advancePaid: number;
  finalCost: number;
  technicianNote?: string;
  publicNote: string;
  ownerUid: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface PublicTicket {
  ticketCode: string;
  deviceBrandModel: string;
  issueCategory: IssueCategory;
  status: RepairStatus;
  estimatedCost: number;
  publicNote: string;
  updatedAt?: Timestamp;
}

export interface PartItem {
  id: string;
  name: string;
  category: PartCategory;
  compatibleModel?: string;
  quantity: number;
  minStock: number;
  buyPrice: number;
  sellPrice: number;
  ownerUid: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface MotherboardComponentInfo {
  key: string;
  nameBn: string;
  nameEn: string;
  shortLabel: string;
  x: number;
  y: number;
  color: 'green' | 'red' | 'yellow';
  role: string;
  commonFaults: string[];
  basicCheck: string;
  safetyTip: string;
}

export const TICKET_CODE_REGEX = /^[A-Z0-9-]+$/;
export const URL_REGEX = /^https?:\/\/.+/;

export const REPAIR_STATUS_ORDER: RepairStatus[] = [
  'received',
  'diagnosing',
  'waiting_parts',
  'repairing',
  'ready',
  'delivered',
];

export const REPAIR_STATUS_META: Record<
  RepairStatus,
  { labelBn: string; labelEn: string; textClass: string; bgClass: string; stepIndex: number }
> = {
  received: {
    labelBn: 'রিসিভ করা হয়েছে',
    labelEn: 'Received',
    textClass: 'text-[#006A4E]',
    bgClass: 'bg-[#E8F3EF]',
    stepIndex: 0,
  },
  diagnosing: {
    labelBn: 'চেকিং চলছে',
    labelEn: 'Diagnosing',
    textClass: 'text-[#B45309]',
    bgClass: 'bg-[#FEF8DC]',
    stepIndex: 1,
  },
  waiting_parts: {
    labelBn: 'পার্টসের অপেক্ষায়',
    labelEn: 'Waiting Parts',
    textClass: 'text-[#B91C1C]',
    bgClass: 'bg-[#FEECEB]',
    stepIndex: 2,
  },
  repairing: {
    labelBn: 'মেরামত চলছে',
    labelEn: 'Repairing',
    textClass: 'text-[#B45309]',
    bgClass: 'bg-[#FEF8DC]',
    stepIndex: 3,
  },
  ready: {
    labelBn: 'ডেলিভারির জন্য প্রস্তুত',
    labelEn: 'Ready',
    textClass: 'text-[#006A4E]',
    bgClass: 'bg-[#E8F3EF]',
    stepIndex: 4,
  },
  delivered: {
    labelBn: 'ডেলিভারি সম্পন্ন',
    labelEn: 'Delivered',
    textClass: 'text-[#334155]',
    bgClass: 'bg-[#E2E8F0]',
    stepIndex: 5,
  },
};

export const ISSUE_CATEGORY_LABELS: Record<IssueCategory, string> = {
  display: 'Display / Touch',
  battery: 'Battery / Power',
  charging: 'Charging Port / IC',
  audio: 'Speaker / Mic',
  software: 'Software / Flash',
  motherboard: 'Motherboard / IC',
  other: 'অন্যান্য (Other)',
};

export const COURSE_CATEGORY_LABELS: Record<CourseCategory, string> = {
  hardware: 'Hardware Basics',
  power: 'Power & Charging',
  display: 'Display & Touch',
  ic: 'IC & Motherboard',
  software: 'Software & Flash',
  tools: 'Tools & Safety',
};

export const COURSE_LEVEL_LABELS: Record<CourseLevel, string> = {
  beginner: 'শুরু (Beginner)',
  intermediate: 'মাঝারি (Intermediate)',
  advanced: 'উন্নত (Advanced)',
};

export const PART_CATEGORY_LABELS: Record<PartCategory, string> = {
  display: 'Display / LCD',
  battery: 'Battery',
  charging: 'Charging Flex/Port',
  ic: 'IC / Chip',
  audio: 'Speaker / Mic',
  glass: 'OCA / Glass',
  other: 'অন্যান্য',
};

export function formatBDT(amount: number): string {
  return `৳${Number(amount || 0).toLocaleString('en-US')}`;
}

export function sanitizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return 'https://www.facebook.com';
  if (URL_REGEX.test(trimmed)) return trimmed;
  return `https://${trimmed.replace(/^\/+/, '')}`;
}
