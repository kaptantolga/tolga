import { useState } from 'react';
import {
  Sprout,
  Calendar,
  Flame,
  Check,
  Clock,
  Flower2,
  Compass,
} from 'lucide-react';
import {
  CULTIVATION_STAGES,
  SALEP_SPECIES,
  MONTHLY_CALENDAR,
} from '../data/salepData';
import BedDiagram from './BedDiagram';

export default function AgronomyGuide() {
  const [activeStage, setActiveStage] = useState(CULTIVATION_STAGES[1].id); // Default to Sırt & Dikim
  const [selectedMonth, setSelectedMonth] = useState(12); // Default to December (current month)

  const currentStageObj =
    CULTIVATION_STAGES.find((s) => s.id === activeStage) || CULTIVATION_STAGES[0];
  const currentMonthObj =
    MONTHLY_CALENDAR.find((m) => m.index === selectedMonth) || MONTHLY_CALENDAR[11];

  return (
    <section id="ekim-rehberi" className="scroll-mt-24 py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-14">
        {/* Section Header */}
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#E6EFE9] text-[#1E3A2F] mb-3">
            <Sprout className="w-3.5 h-3.5" />
            Adım Adım Yetiştiricilik Tekniği
          </span>
          <h2 className="text-2xl sm:text-4xl font-semibold text-[#1A241E] tracking-tight">
            Tarlada Kültür Salebi Nasıl Ekilir ve İşlenir?
          </h2>
          <p className="mt-2.5 text-[#4E5B53] text-sm sm:text-base leading-relaxed">
            Salep tohumlarının doğada çimlenmesi yıllar sürdüğü için ticari üretim{' '}
            <strong className="text-[#1A241E]">sertifikalı anaç yumru veya doku kültürü fidesiyle</strong>{' '}
            yapılır. Başarının sırrı suyu tutmayan yükseltilmiş sırtlar ve doğru zamanda haşlamadır.
          </p>
        </div>

        {/* 4-Step Interactive Cultivation Tabs */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-2.5">
            {CULTIVATION_STAGES.map((stage) => {
              const isActive = stage.id === activeStage;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveStage(stage.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition cursor-pointer ${
                    isActive
                      ? 'bg-[#1E3A2F] text-white border-[#1E3A2F] shadow-sm'
                      : 'bg-white text-[#1A241E] border-[#DDD5C4] hover:border-[#2D5A43]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold mb-1">
                    <span className={isActive ? 'text-[#9ED1B3]' : 'text-[#2D5A43]'}>
                      ADIM {stage.step}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-white/15 text-white'
                          : 'bg-[#F3EDE2] text-[#55635B]'
                      }`}
                    >
                      <Clock className="w-3 h-3" />
                      {stage.timing}
                    </span>
                  </div>
                  <div className="font-semibold text-base">{stage.title}</div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-[#DDD5C4] bg-white p-6 sm:p-8 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#ECE5D7]">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#7A2E53]">
                  Aşama {currentStageObj.step} · {currentStageObj.timing}
                </span>
                <h3 className="text-xl sm:text-2xl font-semibold text-[#1A241E] mt-0.5">
                  {currentStageObj.title}
                </h3>
              </div>
            </div>

            <p className="mt-4 text-sm sm:text-base text-[#3E4B43] leading-relaxed">
              {currentStageObj.summary}
            </p>

            <ul className="mt-5 space-y-3">
              {currentStageObj.bullets.map((b, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-[#2C3831]">
                  <span className="w-5 h-5 rounded-full bg-[#E6EFE9] text-[#1E3A2F] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span className="leading-relaxed">{b}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 rounded-xl bg-[#FAF7F2] border border-[#E2DAC8] p-4 text-xs sm:text-sm text-[#3B4840]">
              <strong className="text-[#1E3A2F] block mb-1">Ziraat Mühendisi Notu:</strong>
              {currentStageObj.proTip}
            </div>
          </div>
        </div>

        {/* Interactive SVG Bed & Tuber Diagram */}
        <BedDiagram />

        {/* Post-Harvest Boiling & Drying Visual Card */}
        <div className="rounded-2xl border border-[#DDD5C4] bg-white overflow-hidden shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 relative min-h-[260px]">
              <img
                src="/images/salep-tubers.jpg"
                alt="Taze salep yumruları, kurutulmuş çekirdek salep ve öğütülmüş toz salep"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-3 left-3 right-3 rounded-xl bg-[#1A241E]/85 backdrop-blur-xs text-white px-3.5 py-2.5 text-xs">
                Solda taze hasat edilmiş yumrular, ortada haşlanıp kurutulmuş kehribar rengi{' '}
                <strong>çekirdek salep</strong> ve öğütülmüş saf salep tozu.
              </div>
            </div>

            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#7A2E53] mb-2">
                <Flame className="w-3.5 h-3.5" />
                Katma Değer Aşaması · 4–5 kg Yaştan 1 kg Kuru Salep
              </span>
              <h3 className="text-xl sm:text-2xl font-semibold text-[#1A241E]">
                Hasat Sonrası Yıkama, Haşlama ve Kurutma Süreci
              </h3>
              <p className="mt-2 text-sm text-[#4A5750] leading-relaxed">
                Yumruları taze olarak satabileceğiniz gibi, geleneksel yöntemle haşlayıp kurutarak raf ömrünü yıllarca uzatabilir ve kilogram değerini 4–5 katına çıkarabilirsiniz:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-5">
                <div className="rounded-xl bg-[#FAF7F2] p-3.5 border border-[#E6DFD1]">
                  <div className="font-mono text-xs font-bold text-[#2D5A43]">1. AYIRMA & YIKAMA</div>
                  <p className="text-xs text-[#425048] mt-1 leading-relaxed">
                    Seneye dikeceğiniz anaç yumruları haşlamadan ayırın. Satışlık yumruları bol soğuk suyla çamurdan arındırın.
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAF7F2] p-3.5 border border-[#E6DFD1]">
                  <div className="font-mono text-xs font-bold text-[#7A2E53]">2. SÜTTE HAŞLAMA</div>
                  <p className="text-xs text-[#425048] mt-1 leading-relaxed">
                    Glukomannanı sabitlemek ve çimlenmeyi durdurmak için kaynar süt, ayran veya peynir altı suyunda <strong>10–15 dk</strong> haşlayın.
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAF7F2] p-3.5 border border-[#E6DFD1]">
                  <div className="font-mono text-xs font-bold text-[#B87324]">3. GÖLGEDE KURUTMA</div>
                  <p className="text-xs text-[#425048] mt-1 leading-relaxed">
                    Doğrudan yakıcı güneşe sermeden, gölge ve rüzgârlı/havadar yerde 7–15 gün taş gibi sertleşene dek kurutun.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Cultivated Species Cards */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Flower2 className="w-5 h-5 text-[#7A2E53]" />
            <h3 className="text-xl sm:text-2xl font-semibold text-[#1A241E]">
              Bakanlık Onaylı, Tarla Kültürüne En Uygun Salep Türleri
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SALEP_SPECIES.map((sp) => (
              <div
                key={sp.latin}
                className="rounded-2xl border border-[#DDD5C4] bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div>
                    <h4 className="text-base font-bold italic text-[#1A241E]">{sp.latin}</h4>
                    <div className="text-xs font-medium text-[#5C6961]">{sp.turkish}</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#F3E7EE] text-[#7A2E53]">
                    {sp.badge}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#425048] leading-relaxed mt-2">
                  {sp.notes}
                </p>
                <div className="mt-3 pt-3 border-t border-[#EFE9DC] grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[#6A776F] block">Çoğalma Gücü:</span>
                    <strong className="text-[#1E3A2F]">{sp.multiplication}</strong>
                  </div>
                  <div>
                    <span className="text-[#6A776F] block">Önerilen Kuşak:</span>
                    <strong className="text-[#1A241E]">{sp.regions}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 12-Month Agronomic Calendar + December Immediate Roadmap */}
        <div id="takvim" className="scroll-mt-24 rounded-2xl border border-[#DDD5C4] bg-white p-5 sm:p-7 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2D5A43]">
                <Calendar className="w-3.5 h-3.5" />
                12 Aylık Salep İş Takvimi
              </span>
              <h3 className="text-xl sm:text-2xl font-semibold text-[#1A241E] mt-0.5">
                Ay Ay Tarla İşlemleri ve Resmî Başvuru Zamanları
              </h3>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#FBF0DF] text-[#8E5215] border border-[#EED3AC] self-start">
              <Compass className="w-3.5 h-3.5" />
              Şu An: Aralık Dönemi Seçili
            </span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-12 gap-1.5 mb-5">
            {MONTHLY_CALENDAR.map((m) => {
              const isSelected = m.index === selectedMonth;
              return (
                <button
                  key={m.index}
                  type="button"
                  onClick={() => setSelectedMonth(m.index)}
                  className={`py-2.5 px-2 rounded-xl text-xs font-semibold border transition cursor-pointer relative ${
                    isSelected
                      ? 'bg-[#1E3A2F] text-white border-[#1E3A2F]'
                      : m.isCurrentMonth
                        ? 'bg-[#FBF0DF] text-[#8E5215] border-[#E5C185]'
                        : 'bg-[#FAF7F2] text-[#425048] border-[#E5DEC9] hover:border-[#2D5A43]'
                  }`}
                >
                  {m.month}
                  {m.isCurrentMonth && !isSelected && (
                    <span className="block text-[9px] font-bold uppercase">Bugün</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] p-5">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-2.5 py-1 rounded-lg bg-[#1E3A2F] text-white text-xs font-bold">
                {currentMonthObj.month}
              </span>
              <h4 className="text-base sm:text-lg font-semibold text-[#1A241E]">
                {currentMonthObj.phase}
              </h4>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="rounded-xl bg-white p-4 border border-[#EAE3D5]">
                <div className="text-xs font-bold uppercase tracking-wider text-[#2D5A43] mb-1">
                  Tarla ve Bakım İşlemi
                </div>
                <p className="text-[#39463E] leading-relaxed">{currentMonthObj.fieldWork}</p>
              </div>
              <div className="rounded-xl bg-white p-4 border border-[#EAE3D5]">
                <div className="text-xs font-bold uppercase tracking-wider text-[#7A2E53] mb-1">
                  Resmî İzin, Hibe & Tedarik Adımı
                </div>
                <p className="text-[#39463E] leading-relaxed">{currentMonthObj.officialWork}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
