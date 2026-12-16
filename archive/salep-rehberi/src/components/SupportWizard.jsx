import { useState, useMemo } from 'react';
import {
  Landmark,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Trees,
  UserCheck,
  FileCheck2,
} from 'lucide-react';
import { GOVERNMENT_SUPPORTS } from '../data/salepData';

export default function SupportWizard() {
  const [isForestVillage, setIsForestVillage] = useState(false);
  const [isYouth, setIsYouth] = useState(true); // <= 40 age
  const [isWoman, setIsWoman] = useState(false);
  const [hasCks, setHasCks] = useState(true);
  const [hasDripIrrigation, setHasDripIrrigation] = useState(true);
  const [goalScope, setGoalScope] = useState('ekim'); // 'ekim' | 'isleme' | 'sera'

  // Calculate Ziraat Bank Hazine Interest Subsidy %
  const ziraatDiscountPct = useMemo(() => {
    let pct = 50; // Base for Tıbbi ve Aromatik Bitkiler
    if (isYouth) pct += 15;
    if (isWoman && !isYouth) pct += 15; // Youth/Woman entrepreneurship bonus (+15%)
    if (isWoman && isYouth) pct += 15; // Combined priority consideration up to cap
    if (hasDripIrrigation) pct += 10;
    return Math.min(100, pct);
  }, [isYouth, isWoman, hasDripIrrigation]);

  const evaluatedSupports = useMemo(() => {
    return GOVERNMENT_SUPPORTS.map((item) => {
      let status = 'eligible'; // 'priority' | 'eligible' | 'conditional' | 'ineligible'
      let statusLabel = 'Başvuruya Uygun';
      let reason = '';

      if (item.requiresForestVillage && !isForestVillage) {
        status = 'ineligible';
        statusLabel = 'Orman Köyü Şartı Var';
        reason = 'Bu paketten yararlanmak için orman köyünde en az 1 yıl ikamet şartı aranır.';
      } else if (!item.scopes.includes(goalScope)) {
        status = 'conditional';
        statusLabel = 'Farklı Yatırım Konusu';
        reason = 'Seçtiğiniz yatırım odağından ziyade açık tarla ekimi için tasarlanmıştır.';
      } else if (item.requiresCks && !hasCks) {
        status = 'conditional';
        statusLabel = 'Önce ÇKS Kaydı Gerekli';
        reason = 'Tapu veya kira kontratı ile İlçe Tarım Müdürlüğünden ÇKS kaydı açtırmanız gerekir.';
      } else if (
        (item.id === 'orkoy' && isForestVillage) ||
        (isYouth && item.youthBonus) ||
        (isWoman && item.womenBonus)
      ) {
        status = 'priority';
        statusLabel =
          item.id === 'orkoy'
            ? 'Size Özel Öncelikli Paket!'
            : 'Ek Puan / Ek İndirim Avantajlı';
        reason =
          item.id === 'orkoy'
            ? 'Orman köyünde ikamet ettiğiniz için %20 hibe + %80 faizsiz kredi paketine doğrudan başvurabilirsiniz.'
            : 'Genç / kadın üretici profiliniz hibe puanlamasında öncelik ve kredide ek faiz indirimi sağlar.';
      }

      return { ...item, status, statusLabel, reason };
    }).sort((a, b) => {
      const order = { priority: 0, eligible: 1, conditional: 2, ineligible: 3 };
      return order[a.status] - order[b.status];
    });
  }, [isForestVillage, isYouth, isWoman, hasCks, goalScope]);

  return (
    <section
      id="destekler"
      className="scroll-mt-24 py-12 sm:py-16 bg-[#F3EDE2] border-y border-[#E2DAC8]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-3xl mb-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#1E3A2F] text-white mb-3">
            <Landmark className="w-3.5 h-3.5" />
            2026 – 2027 Güncel Hibe & Kredi Rehberi
          </span>
          <h2 className="text-2xl sm:text-4xl font-semibold text-[#1A241E] tracking-tight">
            Bana Hangi Devlet Desteği Uygun?
          </h2>
          <p className="mt-2.5 text-[#4A5750] text-sm sm:text-base leading-relaxed">
            Türkiye’de salep için tek bir ulusal paket yerine kurumlara göre ayrılmış{' '}
            <strong className="text-[#1A241E]">6 farklı hibe, faizsiz kredi ve alan desteği</strong>{' '}
            bulunur. Aşağıdan kendi durumunuzu işaretleyin; size uygun programlar otomatik sıralansın.
          </p>
        </div>

        {/* Interactive Profile Filter Bar */}
        <div className="rounded-2xl bg-white border border-[#DDD5C4] p-5 sm:p-6 shadow-xs mb-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-[#5C6961] mb-2.5">
                  1. Üretici Profilinizi Seçin (Birden Fazla Seçebilirsiniz)
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setIsForestVillage((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      isForestVillage
                        ? 'bg-[#1E3A2F] text-white border-[#1E3A2F]'
                        : 'bg-[#FAF7F2] text-[#3B4840] border-[#DED6C4] hover:border-[#2D5A43]'
                    }`}
                  >
                    <Trees className="w-3.5 h-3.5" />
                    Orman Köyünde İkamet Ediyorum
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsYouth((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      isYouth
                        ? 'bg-[#1E3A2F] text-white border-[#1E3A2F]'
                        : 'bg-[#FAF7F2] text-[#3B4840] border-[#DED6C4] hover:border-[#2D5A43]'
                    }`}
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    18 – 40 Yaş (Genç Çiftçi)
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsWoman((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      isWoman
                        ? 'bg-[#7A2E53] text-white border-[#7A2E53]'
                        : 'bg-[#FAF7F2] text-[#3B4840] border-[#DED6C4] hover:border-[#7A2E53]'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Kadın Girişimci
                  </button>

                  <button
                    type="button"
                    onClick={() => setHasCks((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      hasCks
                        ? 'bg-[#1E3A2F] text-white border-[#1E3A2F]'
                        : 'bg-[#FAF7F2] text-[#3B4840] border-[#DED6C4] hover:border-[#2D5A43]'
                    }`}
                  >
                    <FileCheck2 className="w-3.5 h-3.5" />
                    ÇKS Kaydım Var / Açabilirim
                  </button>

                  <button
                    type="button"
                    onClick={() => setHasDripIrrigation((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      hasDripIrrigation
                        ? 'bg-[#1E3A2F] text-white border-[#1E3A2F]'
                        : 'bg-[#FAF7F2] text-[#3B4840] border-[#DED6C4] hover:border-[#2D5A43]'
                    }`}
                  >
                    Damla Sulama Kuracağım
                  </button>
                </div>
              </div>

              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-[#5C6961] mb-2">
                  2. Planladığınız Yatırım Odağı
                </span>
                <div className="inline-flex flex-wrap gap-2">
                  {[
                    { id: 'ekim', label: 'Açık Tarlada Salep Ekimi' },
                    { id: 'isleme', label: 'Kurutma, Öğütme & Paketleme Tesisi' },
                    { id: 'sera', label: 'Örtü Altı / Sera Üretimi' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setGoalScope(tab.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                        goalScope === tab.id
                          ? 'bg-[#2D5A43] text-white border-[#2D5A43]'
                          : 'bg-[#FAF7F2] text-[#4A5750] border-[#DED6C4]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Ziraat Interest Subsidy Live Meter */}
            <div className="lg:col-span-4 rounded-2xl bg-[#FAF7F2] border border-[#E2DAC8] p-4">
              <div className="text-xs font-semibold text-[#55635B]">
                Tahmini Ziraat Bankası Hazine Faiz İndirimi
              </div>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="font-mono text-3xl font-bold text-[#1E3A2F] tabular-nums">
                  %{ziraatDiscountPct}
                </span>
                <span className="text-xs font-semibold text-[#2D5A43]">
                  faiz sübvansiyonu
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#E3DCCB] mt-2.5 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#2D5A43] transition-all duration-300"
                  style={{ width: `${ziraatDiscountPct}%` }}
                />
              </div>
              <p className="text-[11px] text-[#55635B] mt-2 leading-relaxed">
                Tıbbi aromatik bitkiler taban indirimi (%50) üzerine seçtiğiniz kriterler eklendi. Sözleşmeli üretim (+%15) ile %100’e (sıfır faiz) ulaşabilir.
              </p>
            </div>
          </div>
        </div>

        {/* Support Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {evaluatedSupports.map((sup) => {
            const badgeStyles = {
              priority: 'bg-[#E1F0E6] text-[#18402C] border-[#B6D8C2]',
              eligible: 'bg-[#EEF2EE] text-[#2B4739] border-[#D0DDD4]',
              conditional: 'bg-[#FBF0DF] text-[#8E5215] border-[#EED3AC]',
              ineligible: 'bg-[#F2EFE9] text-[#6E7570] border-[#DFDAD0]',
            }[sup.status];

            return (
              <div
                key={sup.id}
                className={`rounded-2xl bg-white border p-5 sm:p-6 shadow-xs flex flex-col justify-between transition ${
                  sup.status === 'ineligible'
                    ? 'border-[#E2DDD2] opacity-75'
                    : sup.status === 'priority'
                      ? 'border-[#2D5A43] ring-1 ring-[#2D5A43]/20'
                      : 'border-[#DDD5C4]'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${badgeStyles}`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {sup.statusLabel}
                    </span>

                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-[#7A2E53]/10 text-[#7A2E53]">
                      {sup.rateBadge}
                    </span>
                  </div>

                  <div className="text-xs font-semibold text-[#5C6961] mb-1">
                    {sup.institution}
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold text-[#1A241E] leading-snug">
                    {sup.title}
                  </h3>
                  <p className="text-xs font-medium text-[#2D5A43] mt-1">
                    Kapsam / Üst Limit: {sup.maxAmount}
                  </p>

                  <p className="text-sm text-[#46534C] mt-3 leading-relaxed">
                    {sup.description}
                  </p>

                  {sup.reason && (
                    <div className="mt-3 rounded-xl bg-[#FAF7F2] px-3 py-2 text-xs text-[#2D5A43] font-medium border border-[#E7E0D2]">
                      {sup.reason}
                    </div>
                  )}

                  <ul className="mt-4 space-y-1.5">
                    {sup.requirements.map((req, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-[#425048]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2D5A43] mt-1.5 shrink-0" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 pt-3.5 border-t border-[#ECE6D9] flex items-start gap-2 text-xs text-[#7D4B16]">
                  <AlertTriangle className="w-4 h-4 text-[#B87324] shrink-0 mt-0.5" />
                  <span>{sup.warning}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
