import { useState, type FormEvent } from 'react';
import {
  doc,
  serverTimestamp,
  writeBatch,
  type FirestoreError,
} from 'firebase/firestore';
import { Plus, Printer, Search, Trash2, Edit3, X } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import {
  formatBDT,
  ISSUE_CATEGORY_LABELS,
  REPAIR_STATUS_META,
  REPAIR_STATUS_ORDER,
  TICKET_CODE_REGEX,
  type IssueCategory,
  type RepairStatus,
  type RepairTicket,
  type ShopSettings,
} from '../../types';

interface AdminTicketsTabProps {
  tickets: RepairTicket[];
  ownerUid: string;
  settings: ShopSettings;
  onToast: (text: string, type: 'success' | 'error') => void;
  onRefresh: () => Promise<void>;
}

function generateTicketCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `GMS-${num}`;
}

export function AdminTicketsTab({
  tickets,
  ownerUid,
  settings,
  onToast,
  onRefresh,
}: AdminTicketsTabProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | RepairStatus>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<RepairTicket | null>(null);
  const [printingTicket, setPrintingTicket] = useState<RepairTicket | null>(null);
  const [saving, setSaving] = useState(false);

  // Form states
  const [ticketCode, setTicketCode] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deviceBrandModel, setDeviceBrandModel] = useState('');
  const [imeiOrSerial, setImeiOrSerial] = useState('');
  const [issueCategory, setIssueCategory] = useState<IssueCategory>('display');
  const [problemDescription, setProblemDescription] = useState('');
  const [status, setStatus] = useState<RepairStatus>('received');
  const [estimatedCost, setEstimatedCost] = useState('0');
  const [advancePaid, setAdvancePaid] = useState('0');
  const [finalCost, setFinalCost] = useState('0');
  const [technicianNote, setTechnicianNote] = useState('');
  const [publicNote, setPublicNote] = useState('');

  const openNew = () => {
    setEditing(null);
    setTicketCode(generateTicketCode());
    setCustomerName('');
    setCustomerPhone('');
    setDeviceBrandModel('');
    setImeiOrSerial('');
    setIssueCategory('display');
    setProblemDescription('');
    setStatus('received');
    setEstimatedCost('0');
    setAdvancePaid('0');
    setFinalCost('0');
    setTechnicianNote('');
    setPublicNote('আপনার ফোনটি রিসিভ করা হয়েছে এবং শীঘ্রই চেকিং শুরু হবে।');
    setModalOpen(true);
  };

  const openEdit = (t: RepairTicket) => {
    setEditing(t);
    setTicketCode(t.ticketCode);
    setCustomerName(t.customerName);
    setCustomerPhone(t.customerPhone);
    setDeviceBrandModel(t.deviceBrandModel);
    setImeiOrSerial(t.imeiOrSerial || '');
    setIssueCategory(t.issueCategory);
    setProblemDescription(t.problemDescription);
    setStatus(t.status);
    setEstimatedCost(String(t.estimatedCost));
    setAdvancePaid(String(t.advancePaid));
    setFinalCost(String(t.finalCost));
    setTechnicianNote(t.technicianNote || '');
    setPublicNote(t.publicNote || '');
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const code = ticketCode.trim().toUpperCase();
    if (!TICKET_CODE_REGEX.test(code) || code.length < 4 || code.length > 20) {
      onToast('টোকেন কোড সঠিক নয় (যেমন: GMS-1001)।', 'error');
      return;
    }
    if (customerName.trim().length < 2 || customerPhone.trim().length < 6) {
      onToast('কাস্টমারের সঠিক নাম ও ফোন নম্বর দিন।', 'error');
      return;
    }
    if (deviceBrandModel.trim().length < 2 || problemDescription.trim().length < 2) {
      onToast('ফোনের মডেল ও সমস্যার বিবরণ দিন।', 'error');
      return;
    }

    setSaving(true);
    const est = Math.max(0, Number(estimatedCost) || 0);
    const adv = Math.max(0, Number(advancePaid) || 0);
    const fin = Math.max(0, Number(finalCost) || 0);

    try {
      const batch = writeBatch(db);
      const id = editing ? editing.id : code;
      const ticketRef = doc(db, 'tickets', id);
      const publicRef = doc(db, 'publicTickets', code);

      if (editing) {
        batch.update(ticketRef, {
          customerName: customerName.trim().slice(0, 100),
          customerPhone: customerPhone.trim().slice(0, 25),
          deviceBrandModel: deviceBrandModel.trim().slice(0, 120),
          imeiOrSerial: imeiOrSerial.trim().slice(0, 40),
          issueCategory,
          problemDescription: problemDescription.trim().slice(0, 600),
          status,
          estimatedCost: est,
          advancePaid: adv,
          finalCost: fin,
          technicianNote: technicianNote.trim().slice(0, 500),
          publicNote: publicNote.trim().slice(0, 300),
          updatedAt: serverTimestamp(),
        });
        batch.update(publicRef, {
          deviceBrandModel: deviceBrandModel.trim().slice(0, 120),
          issueCategory,
          status,
          estimatedCost: fin > 0 ? fin : est,
          publicNote: publicNote.trim().slice(0, 300),
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(ticketRef, {
          ticketCode: code,
          customerName: customerName.trim().slice(0, 100),
          customerPhone: customerPhone.trim().slice(0, 25),
          deviceBrandModel: deviceBrandModel.trim().slice(0, 120),
          imeiOrSerial: imeiOrSerial.trim().slice(0, 40),
          issueCategory,
          problemDescription: problemDescription.trim().slice(0, 600),
          status,
          estimatedCost: est,
          advancePaid: adv,
          finalCost: fin,
          technicianNote: technicianNote.trim().slice(0, 500),
          publicNote: publicNote.trim().slice(0, 300),
          ownerUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.set(publicRef, {
          ticketCode: code,
          deviceBrandModel: deviceBrandModel.trim().slice(0, 120),
          issueCategory,
          status,
          estimatedCost: fin > 0 ? fin : est,
          publicNote: publicNote.trim().slice(0, 300),
          updatedAt: serverTimestamp(),
        });
      }

      await batch.commit();
      setModalOpen(false);
      await onRefresh();
      onToast(editing ? 'রিপেয়ার টিকিট আপডেট হয়েছে।' : `নতুন টিকিট ${code} তৈরি হয়েছে।`, 'success');
    } catch (err) {
      const msg = (err as FirestoreError)?.message || 'সেভ করা যায়নি।';
      onToast(`টিকিট সেভ করতে সমস্যা: ${msg}`, 'error');
      handleFirestoreError(err, editing ? OperationType.UPDATE : OperationType.CREATE, 'tickets');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (t: RepairTicket) => {
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'tickets', t.id));
      batch.delete(doc(db, 'publicTickets', t.ticketCode));
      await batch.commit();
      await onRefresh();
      onToast(`টিকিট ${t.ticketCode} মুছে ফেলা হয়েছে।`, 'success');
    } catch (err) {
      onToast('টিকিট মুছতে সমস্যা হয়েছে।', 'error');
      handleFirestoreError(err, OperationType.DELETE, `tickets/${t.id}`);
    }
  };

  const filtered = tickets.filter((t) => {
    const matchStatus = statusFilter === 'all' || t.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchQuery =
      !q ||
      t.ticketCode.toLowerCase().includes(q) ||
      t.customerName.toLowerCase().includes(q) ||
      t.customerPhone.toLowerCase().includes(q) ||
      t.deviceBrandModel.toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#0D211B]">রিপেয়ার জব কার্ড ও বিলিং</h2>
          <p className="text-sm text-[#4A6058]">
            টিকিট তৈরি করলেই কাস্টমারের জন্য আলাদা গোপনীয়-মুক্ত ট্র্যাকিং কোড সক্রিয় হয়।
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#004F3A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>নতুন টিকিট</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#4A6058] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="টোকেন, নাম, ফোন বা মডেল খুঁজুন..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#D7E2DD] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | RepairStatus)}
          className="px-3 py-2 rounded-lg border border-[#D7E2DD] bg-white text-sm text-[#0D211B] focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
        >
          <option value="all">সব স্ট্যাটাস ({tickets.length})</option>
          {REPAIR_STATUS_ORDER.map((s) => (
            <option key={s} value={s}>
              {REPAIR_STATUS_META[s].labelBn}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#D7E2DD] rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm text-[#4A6058]">কোনো রিপেয়ার টিকিট পাওয়া যায়নি।</p>
            <button
              type="button"
              onClick={openNew}
              className="px-4 py-2 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#004F3A] cursor-pointer"
            >
              প্রথম টিকিট তৈরি করুন
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F0F5F2] border-b border-[#D7E2DD] text-left">
                <tr>
                  <th className="px-4 py-3 font-semibold text-[#0D211B]">টোকেন</th>
                  <th className="px-4 py-3 font-semibold text-[#0D211B]">কাস্টমার ও ফোন</th>
                  <th className="px-4 py-3 font-semibold text-[#0D211B]">মডেল ও সমস্যা</th>
                  <th className="px-4 py-3 font-semibold text-[#0D211B]">অবস্থা</th>
                  <th className="px-4 py-3 font-semibold text-[#0D211B] text-right">বিল / জমা</th>
                  <th className="px-4 py-3 font-semibold text-[#0D211B] text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6EEEA]">
                {filtered.map((t) => {
                  const meta = REPAIR_STATUS_META[t.status];
                  const total = t.finalCost > 0 ? t.finalCost : t.estimatedCost;
                  const due = Math.max(0, total - t.advancePaid);
                  return (
                    <tr key={t.id} className="hover:bg-[#F6F9F7]">
                      <td className="px-4 py-3 font-mono font-semibold text-[#006A4E] whitespace-nowrap">
                        {t.ticketCode}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#0D211B]">{t.customerName}</p>
                        <p className="text-xs font-mono text-[#4A6058] tabular-nums">
                          {t.customerPhone}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#0D211B]">{t.deviceBrandModel}</p>
                        <p className="text-xs text-[#4A6058] truncate max-w-[220px]">
                          {ISSUE_CATEGORY_LABELS[t.issueCategory]} · {t.problemDescription}
                        </p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`text-xs font-semibold ${meta.textClass}`}>
                          {meta.labelBn}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums whitespace-nowrap">
                        <p className="font-semibold text-[#0D211B]">{formatBDT(total)}</p>
                        <p className="text-xs text-[#4A6058]">বাকি {formatBDT(due)}</p>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setPrintingTicket(t)}
                            title="মেমো প্রিন্ট করুন"
                            className="p-2 rounded-lg text-[#006A4E] hover:bg-[#E8F3EF] cursor-pointer"
                          >
                            <Printer className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(t)}
                            title="সম্পাদনা করুন"
                            className="p-2 rounded-lg text-[#B45309] hover:bg-[#FEF8DC] cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(t)}
                            title="মুছে ফেলুন"
                            className="p-2 rounded-lg text-[#D92626] hover:bg-[#FEECEB] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create/Edit Ticket Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl border border-[#D7E2DD] max-w-2xl w-full p-6 my-8 space-y-5">
            <div className="flex items-center justify-between border-b border-[#E6EEEA] pb-3">
              <h3 className="text-lg font-bold text-[#0D211B]">
                {editing ? `টিকিট সম্পাদনা — ${editing.ticketCode}` : 'নতুন রিপেয়ার টিকিট তৈরি'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[#F0F5F2] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#4A6058] mb-1">
                    টোকেন কোড *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={Boolean(editing)}
                    value={ticketCode}
                    onChange={(e) => setTicketCode(e.target.value.toUpperCase())}
                    maxLength={20}
                    className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] font-mono text-sm disabled:bg-[#F0F5F2]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A6058] mb-1">
                    বর্তমান অবস্থা *
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as RepairStatus)}
                    className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
                  >
                    {REPAIR_STATUS_ORDER.map((s) => (
                      <option key={s} value={s}>
                        {REPAIR_STATUS_META[s].labelBn} ({REPAIR_STATUS_META[s].labelEn})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A6058] mb-1">
                    কাস্টমারের নাম *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    maxLength={100}
                    className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A6058] mb-1">
                    মোবাইল নম্বর *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    maxLength={25}
                    className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A6058] mb-1">
                    ফোনের ব্র্যান্ড ও মডেল *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="যেমন: Redmi Note 12"
                    value={deviceBrandModel}
                    onChange={(e) => setDeviceBrandModel(e.target.value)}
                    maxLength={120}
                    className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A6058] mb-1">
                    সমস্যার ক্যাটাগরি *
                  </label>
                  <select
                    value={issueCategory}
                    onChange={(e) => setIssueCategory(e.target.value as IssueCategory)}
                    className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
                  >
                    {(Object.keys(ISSUE_CATEGORY_LABELS) as IssueCategory[]).map((k) => (
                      <option key={k} value={k}>
                        {ISSUE_CATEGORY_LABELS[k]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4A6058] mb-1">
                  সমস্যার বিস্তারিত বিবরণ *
                </label>
                <textarea
                  rows={2}
                  required
                  value={problemDescription}
                  onChange={(e) => setProblemDescription(e.target.value)}
                  maxLength={600}
                  className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#4A6058] mb-1">
                    IMEI (ঐচ্ছিক)
                  </label>
                  <input
                    type="text"
                    value={imeiOrSerial}
                    onChange={(e) => setImeiOrSerial(e.target.value)}
                    maxLength={40}
                    className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A6058] mb-1">
                    আনুমানিক বিল (৳)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={estimatedCost}
                    onChange={(e) => setEstimatedCost(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] font-mono text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A6058] mb-1">
                    অগ্রিম জমা (৳)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={advancePaid}
                    onChange={(e) => setAdvancePaid(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] font-mono text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A6058] mb-1">
                    চূড়ান্ত বিল (৳)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={finalCost}
                    onChange={(e) => setFinalCost(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] font-mono text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#4A6058] mb-1">
                    কাস্টমারকে দেখানোর নোট (পাবলিক ট্র্যাকার)
                  </label>
                  <input
                    type="text"
                    value={publicNote}
                    onChange={(e) => setPublicNote(e.target.value)}
                    maxLength={300}
                    placeholder="যেমন: ডিসপ্লে পরিবর্তন শেষ, কাল নেওয়া যাবে"
                    className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A6058] mb-1">
                    অভ্যন্তরীণ টেকনিশিয়ান নোট (গোপনীয়)
                  </label>
                  <input
                    type="text"
                    value={technicianNote}
                    onChange={(e) => setTechnicianNote(e.target.value)}
                    maxLength={500}
                    className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E6EEEA]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#D7E2DD] text-sm font-semibold text-[#4A6058] hover:bg-[#F0F5F2] cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#004F3A] disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'সেভ হচ্ছে...' : 'সংরক্ষণ করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Customer Memo Modal */}
      {printingTicket && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-5 border border-[#D7E2DD]">
            <div id="printable-memo" className="space-y-4">
              <div className="text-center border-b-2 border-[#006A4E] pb-3">
                <h3 className="text-xl font-bold text-[#006A4E]">{settings.shopNameBn}</h3>
                <p className="text-xs text-[#4A6058]">{settings.address}</p>
                <p className="text-xs font-mono text-[#0D211B] mt-0.5">ফোন: {settings.phone}</p>
              </div>

              <div className="flex justify-between text-xs font-mono border-b border-dashed border-[#CBD5E1] pb-2">
                <span>টোকেন: <strong>{printingTicket.ticketCode}</strong></span>
                <span>স্ট্যাটাস: <strong>{REPAIR_STATUS_META[printingTicket.status].labelBn}</strong></span>
              </div>

              <div className="text-sm space-y-1.5">
                <p><span className="text-[#4A6058]">কাস্টমার:</span> <strong>{printingTicket.customerName}</strong></p>
                <p><span className="text-[#4A6058]">ফোন:</span> <span className="font-mono">{printingTicket.customerPhone}</span></p>
                <p><span className="text-[#4A6058]">মডেল:</span> <strong>{printingTicket.deviceBrandModel}</strong></p>
                <p><span className="text-[#4A6058]">সমস্যা:</span> {printingTicket.problemDescription}</p>
              </div>

              <div className="bg-[#F6F9F7] rounded-lg p-3 text-sm font-mono tabular-nums space-y-1">
                <div className="flex justify-between">
                  <span>আনুমানিক/চূড়ান্ত বিল</span>
                  <strong>{formatBDT(printingTicket.finalCost > 0 ? printingTicket.finalCost : printingTicket.estimatedCost)}</strong>
                </div>
                <div className="flex justify-between">
                  <span>অগ্রিম জমা</span>
                  <span>{formatBDT(printingTicket.advancePaid)}</span>
                </div>
                <div className="flex justify-between border-t border-[#D7E2DD] pt-1 text-[#006A4E]">
                  <span>বাকি টাকা</span>
                  <strong>
                    {formatBDT(
                      Math.max(
                        0,
                        (printingTicket.finalCost > 0 ? printingTicket.finalCost : printingTicket.estimatedCost) -
                          printingTicket.advancePaid
                      )
                    )}
                  </strong>
                </div>
              </div>

              <p className="text-[11px] text-center text-[#4A6058]">
                লাইভ স্ট্যাটাস দেখতে আমাদের অ্যাপে টোকেন কোড <strong>{printingTicket.ticketCode}</strong> ব্যবহার করুন।
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E6EEEA]">
              <button
                type="button"
                onClick={() => setPrintingTicket(null)}
                className="px-4 py-2 rounded-lg border border-[#D7E2DD] text-sm font-semibold text-[#4A6058] cursor-pointer"
              >
                বন্ধ করুন
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#004F3A] cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>প্রিন্ট করুন</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
