import { Clock, ExternalLink, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { formatBDT, type ServiceItem, type ShopSettings } from '../types';

interface ServiceRatesSectionProps {
  services: ServiceItem[];
  settings: ShopSettings;
}

export function ServiceRatesSection({ services, settings }: ServiceRatesSectionProps) {
  return (
    <>
      <section id="rates" className="scroll-mt-20 py-14 sm:py-16 bg-white border-t border-[#D7E2DD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-[#006A4E] mb-2">
                আনুমানিক সার্ভিস চার্জ · Service Rate Guide
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0D211B]">
                সাধারণ Android রিপেয়ারের আনুমানিক খরচ
              </h2>
              <p className="text-sm text-[#4A6058] mt-1.5">
                মডেল ও পার্টসের কোয়ালিটি অনুযায়ী চূড়ান্ত খরচ কিছুটা কমবেশি হতে পারে। সঠিক দাম জানতে Facebook পেইজে মডেলের নাম পাঠান।
              </p>
            </div>
            <a
              href={settings.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#D92626] text-white text-sm font-semibold hover:bg-[#B91C1C] transition-colors whitespace-nowrap shrink-0"
            >
              <span>মডেল অনুযায়ী দাম জানুন</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          <div className="border border-[#D7E2DD] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#F0F5F2] border-b border-[#D7E2DD] text-left">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold text-[#0D211B]">সার্ভিসের নাম</th>
                    <th className="px-5 py-3.5 font-semibold text-[#0D211B]">আনুমানিক সময়</th>
                    <th className="px-5 py-3.5 font-semibold text-[#0D211B]">ওয়ারেন্টি / গ্যারান্টি</th>
                    <th className="px-5 py-3.5 font-semibold text-[#0D211B] text-right">
                      আনুমানিক খরচ
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6EEEA]">
                  {services.map((srv) => (
                    <tr key={srv.id} className="hover:bg-[#F6F9F7] transition-colors">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#0D211B]">{srv.nameBn}</p>
                        <p className="text-xs text-[#4A6058]">{srv.nameEn}</p>
                      </td>
                      <td className="px-5 py-3.5 text-[#4A6058] whitespace-nowrap">
                        {srv.estimatedTime}
                      </td>
                      <td className="px-5 py-3.5 text-[#4A6058] whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-[#006A4E] shrink-0" />
                          {srv.warranty}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono font-semibold text-[#006A4E] tabular-nums whitespace-nowrap">
                        {formatBDT(srv.priceMin)} – {formatBDT(srv.priceMax)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Contact & Footer */}
      <footer className="bg-[#0D211B] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-5 space-y-3">
              <h3 className="text-xl font-bold text-[#FACC15]">{settings.shopNameBn}</h3>
              <p className="text-sm text-white/80 leading-relaxed max-w-md">{settings.tagline}</p>
              {settings.ownerNote && (
                <p className="text-xs text-white/65 leading-relaxed max-w-md">
                  {settings.ownerNote}
                </p>
              )}
              <div className="pt-2">
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D92626] text-white text-sm font-semibold hover:bg-[#B91C1C] transition-colors whitespace-nowrap"
                >
                  <span>আমাদের Facebook পেইজে যুক্ত হন</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="md:col-span-4 space-y-3 text-sm text-white/85">
              <h4 className="font-semibold text-white">যোগাযোগ ও ঠিকানা</h4>
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#FACC15] shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </p>
              <p className="flex items-center gap-2.5 font-mono tabular-nums">
                <Phone className="w-4 h-4 text-[#FACC15] shrink-0" />
                <a href={`tel:${settings.phone}`} className="hover:underline">
                  {settings.phone}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#FACC15] shrink-0" />
                <span>{settings.openingHours}</span>
              </p>
            </div>

            <div className="md:col-span-3 space-y-2 text-sm text-white/80">
              <h4 className="font-semibold text-white">দ্রুত লিংক</h4>
              <ul className="space-y-2">
                <li>
                  <a href="#course" className="hover:text-[#FACC15] transition-colors">
                    ফ্রি মোবাইল রিপেয়ার কোর্স
                  </a>
                </li>
                <li>
                  <a href="#motherboard" className="hover:text-[#FACC15] transition-colors">
                    কম্পোনেন্টস গাইড
                  </a>
                </li>
                <li>
                  <a href="#tracker" className="hover:text-[#FACC15] transition-colors">
                    লাইভ স্ট্যাটাস ট্র্যাকার
                  </a>
                </li>
                <li>
                  <a href="#rates" className="hover:text-[#FACC15] transition-colors">
                    সার্ভিস রেট তালিকা
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/60">
            <span>© {new Date().getFullYear()} {settings.shopNameBn} ({settings.shopNameEn})</span>
            <span>Android Servicing · Learning · Facebook Support</span>
          </div>
        </div>
      </footer>
    </>
  );
}
