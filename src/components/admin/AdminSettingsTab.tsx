import { useEffect, useState, type FormEvent } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ExternalLink, Save } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { sanitizeUrl, type ShopSettings } from '../../types';

interface AdminSettingsTabProps {
  settings: ShopSettings;
  onToast: (text: string, type: 'success' | 'error') => void;
  onSaved: (next: ShopSettings) => void;
}

export function AdminSettingsTab({ settings, onToast, onSaved }: AdminSettingsTabProps) {
  const [shopNameBn, setShopNameBn] = useState(settings.shopNameBn);
  const [shopNameEn, setShopNameEn] = useState(settings.shopNameEn);
  const [tagline, setTagline] = useState(settings.tagline);
  const [facebookUrl, setFacebookUrl] = useState(settings.facebookUrl);
  const [phone, setPhone] = useState(settings.phone);
  const [whatsapp, setWhatsapp] = useState(settings.whatsapp || '');
  const [address, setAddress] = useState(settings.address);
  const [openingHours, setOpeningHours] = useState(settings.openingHours);
  const [ownerNote, setOwnerNote] = useState(settings.ownerNote || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setShopNameBn(settings.shopNameBn);
    setShopNameEn(settings.shopNameEn);
    setTagline(settings.tagline);
    setFacebookUrl(settings.facebookUrl);
    setPhone(settings.phone);
    setWhatsapp(settings.whatsapp || '');
    setAddress(settings.address);
    setOpeningHours(settings.openingHours);
    setOwnerNote(settings.ownerNote || '');
  }, [settings]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const safeFb = sanitizeUrl(facebookUrl);
    setSaving(true);
    try {
      const payload = {
        shopNameBn: shopNameBn.trim().slice(0, 120),
        shopNameEn: shopNameEn.trim().slice(0, 120),
        tagline: tagline.trim().slice(0, 200),
        facebookUrl: safeFb.slice(0, 300),
        phone: phone.trim().slice(0, 30),
        whatsapp: whatsapp.trim().slice(0, 30),
        address: address.trim().slice(0, 300),
        openingHours: openingHours.trim().slice(0, 150),
        ownerNote: ownerNote.trim().slice(0, 400),
      };
      await setDoc(doc(db, 'settings', 'shop'), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
      onSaved(payload);
      onToast('দোকানের তথ্য ও Facebook পেইজ লিংক আপডেট হয়েছে।', 'success');
    } catch (err) {
      onToast('সেটিংস সেভ করা যায়নি।', 'error');
      handleFirestoreError(err, OperationType.WRITE, 'settings/shop');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h2 className="text-xl font-bold text-[#0D211B]">দোকানের তথ্য ও Facebook পেইজ সেটিংস</h2>
        <p className="text-sm text-[#4A6058]">
          এখানে আপনার আসল Facebook Page লিংক, ঠিকানা ও ফোন নম্বর দিলে পুরো অ্যাপের সব বাটন তাৎক্ষণিকভাবে আপডেট হবে।
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white border border-[#D7E2DD] rounded-xl p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#4A6058] mb-1">
              দোকানের নাম (বাংলা) *
            </label>
            <input
              type="text"
              required
              value={shopNameBn}
              onChange={(e) => setShopNameBn(e.target.value)}
              maxLength={120}
              className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4A6058] mb-1">
              Shop Name (English) *
            </label>
            <input
              type="text"
              required
              value={shopNameEn}
              onChange={(e) => setShopNameEn(e.target.value)}
              maxLength={120}
              className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#D92626] mb-1">
            দোকানের Facebook Page URL *
          </label>
          <div className="flex gap-2">
            <input
              type="url"
              required
              placeholder="https://www.facebook.com/yourpage"
              value={facebookUrl}
              onChange={(e) => setFacebookUrl(e.target.value)}
              maxLength={300}
              className="flex-1 px-3 py-2 rounded-lg border border-[#D92626]/40 bg-[#FFFBFB] text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#D92626]"
            />
            <a
              href={sanitizeUrl(facebookUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D7E2DD] text-xs font-semibold text-[#0D211B] hover:bg-[#F0F5F2] whitespace-nowrap"
            >
              <span>টেস্ট</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#4A6058] mb-1">ট্যাগলাইন *</label>
          <input
            type="text"
            required
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            maxLength={200}
            className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#4A6058] mb-1">ফোন নম্বর *</label>
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              maxLength={30}
              className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] font-mono text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4A6058] mb-1">
              WhatsApp (ঐচ্ছিক)
            </label>
            <input
              type="text"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              maxLength={30}
              className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] font-mono text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#4A6058] mb-1">ঠিকানা *</label>
          <input
            type="text"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            maxLength={300}
            className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#4A6058] mb-1">
            খোলা থাকার সময় *
          </label>
          <input
            type="text"
            required
            value={openingHours}
            onChange={(e) => setOpeningHours(e.target.value)}
            maxLength={150}
            className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#4A6058] mb-1">
            কাস্টমারদের জন্য সংক্ষিপ্ত নোট
          </label>
          <textarea
            rows={2}
            value={ownerNote}
            onChange={(e) => setOwnerNote(e.target.value)}
            maxLength={400}
            className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
          />
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#004F3A] disabled:opacity-60 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'সেভ হচ্ছে...' : 'সেটিংস সেভ করুন'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
