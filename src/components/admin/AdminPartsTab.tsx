import { useState, type FormEvent } from 'react';
import { deleteDoc, doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { AlertTriangle, Minus, Plus, Trash2, X } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { formatBDT, PART_CATEGORY_LABELS, type PartCategory, type PartItem } from '../../types';

interface AdminPartsTabProps {
  parts: PartItem[];
  ownerUid: string;
  onToast: (text: string, type: 'success' | 'error') => void;
  onRefresh: () => Promise<void>;
}

export function AdminPartsTab({ parts, ownerUid, onToast, onRefresh }: AdminPartsTabProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<PartCategory>('display');
  const [compatibleModel, setCompatibleModel] = useState('');
  const [quantity, setQuantity] = useState('5');
  const [minStock, setMinStock] = useState('2');
  const [buyPrice, setBuyPrice] = useState('0');
  const [sellPrice, setSellPrice] = useState('0');

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      onToast('পার্টসের সঠিক নাম লিখুন।', 'error');
      return;
    }
    setSaving(true);
    const id = `part-${Date.now()}`;
    try {
      await setDoc(doc(db, 'parts', id), {
        name: name.trim().slice(0, 120),
        category,
        compatibleModel: compatibleModel.trim().slice(0, 120),
        quantity: Math.max(0, Number(quantity) || 0),
        minStock: Math.max(0, Number(minStock) || 0),
        buyPrice: Math.max(0, Number(buyPrice) || 0),
        sellPrice: Math.max(0, Number(sellPrice) || 0),
        ownerUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setModalOpen(false);
      setName('');
      setCompatibleModel('');
      await onRefresh();
      onToast('নতুন পার্টস স্টকে যুক্ত হয়েছে।', 'success');
    } catch (err) {
      onToast('পার্টস যুক্ত করতে সমস্যা হয়েছে।', 'error');
      handleFirestoreError(err, OperationType.CREATE, `parts/${id}`);
    } finally {
      setSaving(false);
    }
  };

  const adjustQty = async (part: PartItem, delta: number) => {
    const next = Math.max(0, part.quantity + delta);
    if (next === part.quantity) return;
    try {
      await updateDoc(doc(db, 'parts', part.id), {
        quantity: next,
        updatedAt: serverTimestamp(),
      });
      await onRefresh();
    } catch (err) {
      onToast('স্টক আপডেট করা যায়নি।', 'error');
      handleFirestoreError(err, OperationType.UPDATE, `parts/${part.id}`);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'parts', id));
      await onRefresh();
      onToast('পার্টস মুছে ফেলা হয়েছে।', 'success');
    } catch (err) {
      onToast('মুছতে সমস্যা হয়েছে।', 'error');
      handleFirestoreError(err, OperationType.DELETE, `parts/${id}`);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#0D211B]">পার্টস স্টক ও ইনভেন্টরি</h2>
          <p className="text-sm text-[#4A6058]">
            ডিসপ্লে, ব্যাটারি, চার্জিং ফ্লেক্স ও IC স্টকের বর্তমান অবস্থা।
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#004F3A] cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>পার্টস যোগ করুন</span>
        </button>
      </div>

      <div className="bg-white border border-[#D7E2DD] rounded-xl overflow-hidden">
        {parts.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm text-[#4A6058]">এখনো কোনো পার্টস স্টকে যোগ করা হয়নি।</p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="px-4 py-2 rounded-lg bg-[#006A4E] text-white text-sm font-semibold cursor-pointer"
            >
              প্রথম পার্টস যোগ করুন
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F0F5F2] border-b border-[#D7E2DD] text-left">
                <tr>
                  <th className="px-4 py-3 font-semibold text-[#0D211B]">পার্টসের নাম</th>
                  <th className="px-4 py-3 font-semibold text-[#0D211B]">ক্যাটাগরি</th>
                  <th className="px-4 py-3 font-semibold text-[#0D211B] text-right">ক্রয় / বিক্রয়</th>
                  <th className="px-4 py-3 font-semibold text-[#0D211B] text-center">স্টক</th>
                  <th className="px-4 py-3 font-semibold text-[#0D211B] text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6EEEA]">
                {parts.map((p) => {
                  const low = p.quantity <= p.minStock;
                  return (
                    <tr key={p.id} className="hover:bg-[#F6F9F7]">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#0D211B]">{p.name}</p>
                        {p.compatibleModel && (
                          <p className="text-xs text-[#4A6058]">{p.compatibleModel}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-[#4A6058] whitespace-nowrap">
                        {PART_CATEGORY_LABELS[p.category]}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums whitespace-nowrap">
                        <span className="text-[#4A6058]">{formatBDT(p.buyPrice)}</span>
                        <span className="mx-1 text-[#94A3B8]">/</span>
                        <strong className="text-[#006A4E]">{formatBDT(p.sellPrice)}</strong>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => adjustQty(p, -1)}
                            className="w-7 h-7 rounded border border-[#D7E2DD] flex items-center justify-center hover:bg-[#F0F5F2] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span
                            className={`font-mono font-bold w-8 text-center tabular-nums ${
                              low ? 'text-[#D92626]' : 'text-[#0D211B]'
                            }`}
                          >
                            {p.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => adjustQty(p, 1)}
                            className="w-7 h-7 rounded border border-[#D7E2DD] flex items-center justify-center hover:bg-[#F0F5F2] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        {low && (
                          <p className="text-[11px] font-semibold text-[#D92626] flex items-center justify-center gap-1 mt-1">
                            <AlertTriangle className="w-3 h-3" /> কম স্টক
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(p.id)}
                          className="p-2 rounded-lg text-[#D92626] hover:bg-[#FEECEB] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-[#D7E2DD] max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E6EEEA] pb-3">
              <h3 className="text-lg font-bold text-[#0D211B]">নতুন পার্টস যোগ করুন</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-[#F0F5F2] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="space-y-3">
              <input
                type="text"
                required
                placeholder="পার্টসের নাম (যেমন: Redmi Note 11 Display)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PartCategory)}
                  className="px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
                >
                  {(Object.keys(PART_CATEGORY_LABELS) as PartCategory[]).map((k) => (
                    <option key={k} value={k}>
                      {PART_CATEGORY_LABELS[k]}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="মডেল (ঐচ্ছিক)"
                  value={compatibleModel}
                  onChange={(e) => setCompatibleModel(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="স্টক সংখ্যা"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm font-mono"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="সতর্কতা সীমা"
                  value={minStock}
                  onChange={(e) => setMinStock(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm font-mono"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="ক্রয় মূল্য (৳)"
                  value={buyPrice}
                  onChange={(e) => setBuyPrice(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm font-mono"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="বিক্রয় মূল্য (৳)"
                  value={sellPrice}
                  onChange={(e) => setSellPrice(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm font-mono"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E6EEEA]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#D7E2DD] text-sm font-semibold text-[#4A6058] cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#004F3A] cursor-pointer"
                >
                  {saving ? 'সেভ হচ্ছে...' : 'সংরক্ষণ করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
