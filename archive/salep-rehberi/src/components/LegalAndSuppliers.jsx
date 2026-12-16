import { useState, useEffect } from 'react';
import {
  ShieldAlert,
  ClipboardCheck,
  Building2,
  MapPin,
  Search,
  RotateCcw,
  CheckSquare,
  Square,
} from 'lucide-react';
import { LEGAL_CHECKLIST, CERTIFIED_SUPPLIERS } from '../data/salepData';

const STORAGE_KEY = 'salep_legal_checklist_v1';

export default function LegalAndSuppliers() {
  const [checkedIds, setCheckedIds] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [regionFilter, setRegionFilter] = useState('Tümü');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // ignore storage errors
    }
  }, [checkedIds]);

  const toggleStep = (id) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const progressPct = Math.round((checkedIds.length / LEGAL_CHECKLIST.length) * 100);

  const regions = ['Tümü', 'Marmara', 'Ege', 'Karadeniz', 'Akdeniz'];

  const filteredSuppliers = CERTIFIED_SUPPLIERS.filter((sup) => {
    const matchesRegion =
      regionFilter === 'Tümü' || sup.region.toLowerCase().includes(regionFilter.toLowerCase());
    const q = searchTerm.trim().toLowerCase();
    const matchesQuery =
      !q ||
      sup.name.toLowerCase().includes(q) ||
      sup.city.toLowerCase().includes(q) ||
      sup.note.toLowerCase().includes(q);
    return matchesRegion && matchesQuery;
  });

  return (
    <section
      id="yasal-izin"
      className="scroll-mt-24 py-12 sm:py-16 bg-[#F3EDE2] border-t border-[#E2DAC8]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        {/* Legal Warning Banner */}
        <div className="rounded-2xl border-2 border-[#C77D28]/40 bg-[#FFF9F0] p-5 sm:p-7 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F8E4C4] text-[#9A5518] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-xs font-bold uppercase tracking-wider text-[#9A5518]">
                  2872 Sayılı Çevre Kanunu & CITES Sözleşmesi Uyarısı
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold text-[#1A241E]">
                Doğadan Salep Sökmek Yasaktır (2026 Cezası: 699.245 TL) — Tarlada İzinli Üretim Serbesttir!
              </h2>
              <p className="mt-1.5 text-sm text-[#4A4338] leading-relaxed">
                Kendi tapulu arazinizde doğal çıkmış olsa bile doğadaki yabani orkide yumrularını izinsiz sökmek ve çoğaltım materyali yapmak ağır idari para cezasına tabidir. Yasal üretim;{' '}
                <strong>7 Haziran 2024 tarihli Gıda ve Çoğaltım Amaçlı Salep Üretim Talimatı</strong>{' '}
                uyarınca faturalı yumru alıp İlçe Tarım Müdürlüğüne kayıt yaptırılarak güvenle yürütülür.
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Checklist + Certified Suppliers */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left: 8-Step Interactive Checklist */}
          <div className="lg:col-span-5 rounded-2xl border border-[#DDD5C4] bg-white p-5 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1E3A2F]">
                <ClipboardCheck className="w-4 h-4" />
                Kişisel Hazırlık Takipçisi
              </span>
              {checkedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCheckedIds([])}
                  className="inline-flex items-center gap-1 text-xs text-[#68756D] hover:text-[#1A241E] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Sıfırla
                </button>
              )}
            </div>

            <h3 className="text-xl font-semibold text-[#1A241E]">
              Adım Adım Resmî İzin Kontrol Listesi
            </h3>
            <p className="text-xs text-[#5C6961] mt-1">
              Tamamladığınız adımları işaretleyin (tarayıcınıza otomatik kaydedilir).
            </p>

            {/* Progress bar */}
            <div className="mt-4 mb-5">
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-[#425048]">
                  {checkedIds.length} / {LEGAL_CHECKLIST.length} adım tamamlandı
                </span>
                <span className="font-mono text-[#1E3A2F] tabular-nums">%{progressPct}</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#ECE5D8] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#2D5A43] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="space-y-2.5">
              {LEGAL_CHECKLIST.map((item, idx) => {
                const done = checkedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleStep(item.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition flex items-start gap-3 cursor-pointer ${
                      done
                        ? 'bg-[#EEF5F0] border-[#B5D4BF]'
                        : 'bg-[#FAF7F2] border-[#E5DEC9] hover:border-[#2D5A43]'
                    }`}
                  >
                    {done ? (
                      <CheckSquare className="w-5 h-5 text-[#2D5A43] shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-5 h-5 text-[#7A877F] shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs font-bold ${
                            done ? 'line-through text-[#5B7263]' : 'text-[#1A241E]'
                          }`}
                        >
                          {idx + 1}. {item.title}
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white border border-[#E2DAC8] text-[#5C6961] shrink-0">
                          {item.phase}
                        </span>
                      </div>
                      <p className="text-xs text-[#55635B] mt-1 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Certified Suppliers & Research Institutes */}
          <div id="tedarikciler" className="scroll-mt-24 lg:col-span-7 rounded-2xl border border-[#DDD5C4] bg-white p-5 sm:p-6 shadow-xs">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#7A2E53] mb-1">
              <Building2 className="w-4 h-4" />
              Yasal Yumru & Fide Kaynakları
            </span>
            <h3 className="text-xl sm:text-2xl font-semibold text-[#1A241E]">
              TAGEM Araştırma Enstitüleri & BÜGEM Kayıtlı Tedarikçiler
            </h3>
            <p className="text-xs sm:text-sm text-[#525E57] mt-1 leading-relaxed">
              Üretim izni alabilmek için yumru veya fidelerin mutlaka Bakanlık enstitülerinden ya da{' '}
              <strong>Bitkisel Üretim Genel Müdürlüğü (BÜGEM)</strong> listesinde yer alan yetkili üreticilerden faturalı alınması şarttır.
            </p>

            {/* Region Filter & Search */}
            <div className="flex flex-col sm:flex-row gap-3 mt-4 mb-4">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#6E7B73] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="İl, kurum veya birlik ara (örn. Balıkesir, İzmir, Samsun)..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#DDD5C4] bg-[#FAF7F2] text-xs sm:text-sm text-[#1A241E] focus:outline-none focus:border-[#2D5A43]"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {regions.map((reg) => (
                  <button
                    key={reg}
                    type="button"
                    onClick={() => setRegionFilter(reg)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      regionFilter === reg
                        ? 'bg-[#1E3A2F] text-white border-[#1E3A2F]'
                        : 'bg-[#FAF7F2] text-[#4A5750] border-[#E2DAC8]'
                    }`}
                  >
                    {reg}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
              {filteredSuppliers.map((sup, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-[#E6DFD1] bg-[#FAF7F2] p-4 hover:border-[#2D5A43]/60 transition"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        sup.type.includes('TAGEM')
                          ? 'bg-[#1E3A2F] text-white'
                          : 'bg-[#E9E2D4] text-[#3B4840]'
                      }`}
                    >
                      {sup.type}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A2E53]">
                      <MapPin className="w-3.5 h-3.5" />
                      {sup.city}
                    </span>
                  </div>
                  <h4 className="text-sm sm:text-base font-semibold text-[#1A241E] mt-1">
                    {sup.name}
                  </h4>
                  <p className="text-xs text-[#525E57] mt-1 leading-relaxed">{sup.note}</p>
                </div>
              ))}

              {filteredSuppliers.length === 0 && (
                <div className="text-center py-8 text-sm text-[#5C6961]">
                  Aradığınız kritere uygun kayıt bulunamadı. Filtreyi sıfırlayıp tüm bölgeleri inceleyebilirsiniz.
                </div>
              )}
            </div>

            <div className="mt-4 rounded-xl bg-[#F5EFE4] p-3.5 text-xs text-[#4A5750] border border-[#E2DAC8]">
              <strong className="text-[#1A241E]">Önemli Hatırlatma:</strong> Çoğaltım amaçlı yumru/fide satış izinleri yıllık denetime tabidir. Ödeme yapmadan önce satıcının güncel BÜGEM yetki durumunu kendi{' '}
              <strong>İl/İlçe Tarım ve Orman Müdürlüğünüzün Bitkisel Üretim birimine</strong> teyit ettiriniz.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
