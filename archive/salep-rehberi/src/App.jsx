import { useState } from 'react';
import {
  Sprout,
  Calculator,
  Landmark,
  ShieldCheck,
  Calendar,
  ArrowRight,
  Menu,
  X,
  CheckCircle2,
} from 'lucide-react';
import { HERO_METRICS } from './data/salepData';
import AgronomyGuide from './components/AgronomyGuide';
import YieldCalculator from './components/YieldCalculator';
import SupportWizard from './components/SupportWizard';
import LegalAndSuppliers from './components/LegalAndSuppliers';

const NAV_ITEMS = [
  { label: 'Ekim Tekniği', href: '#ekim-rehberi' },
  { label: 'Maliyet & Getiri Simülatörü', href: '#hesaplayici' },
  { label: 'Devlet Destekleri', href: '#destekler' },
  { label: '12 Aylık Takvim', href: '#takvim' },
  { label: 'İzin & Tedarikçiler', href: '#yasal-izin' },
];

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1A241E]">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/92 backdrop-blur-md border-b border-[#E2DAC8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a href="#" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-[#1E3A2F] text-white flex items-center justify-center shadow-xs group-hover:bg-[#2D5A43] transition">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <span className="font-editorial text-lg font-bold tracking-tight text-[#1A241E] block leading-none">
                Salep Rehberi
              </span>
              <span className="text-[11px] font-medium text-[#5C6961] block mt-0.5">
                Türkiye Yasal Ekim & Hibe Portalı · 2026/27
              </span>
            </div>
          </a>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-6">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-xs xl:text-sm font-semibold text-[#3F4D45] hover:text-[#1E3A2F] transition"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden sm:flex items-center gap-2">
            <a
              href="#hesaplayici"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#1E3A2F] text-white hover:bg-[#2D5A43] transition shadow-xs"
            >
              <Calculator className="w-3.5 h-3.5" />
              Kazanç Hesapla
            </a>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-2 rounded-xl border border-[#DDD5C4] text-[#1A241E] bg-white cursor-pointer"
            aria-label="Menüyü Aç/Kapat"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E2DAC8] bg-[#FAF7F2] px-4 py-3 space-y-1.5">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-[#2A3730] hover:bg-[#EFE9DC]"
              >
                {item.label}
              </a>
            ))}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {/* Editorial Hero Section */}
        <section className="pt-8 pb-12 sm:pt-12 sm:pb-16 border-b border-[#E5DEC9]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E6EFE9] border border-[#C6DCD0] text-[#1E3A2F] text-xs font-semibold mb-4">
                  <ShieldCheck className="w-4 h-4" />
                  Tarım ve Orman Bakanlığı Mevzuatına Uygun Üretim Rehberi
                </div>

                <h1 className="text-3xl sm:text-5xl font-semibold text-[#1A241E] leading-[1.15] tracking-tight">
                  Türkiye’de Yasal Salep Ekimi ve{' '}
                  <span className="text-[#7A2E53] italic">2026–2027 Devlet Destekleri</span>
                </h1>

                <p className="mt-4 text-base sm:text-lg text-[#45534B] leading-relaxed max-w-2xl">
                  Doğadan koparılması ağır cezalarla yasak olan ancak faturalı anaç yumru ve İlçe Tarım izniyle tarlada yetiştirildiğinde yüksek getiri sağlayan{' '}
                  <strong className="text-[#1A241E]">kültür salebi üretiminin</strong> tüm teknik aşamaları, maliyet-getiri simülatörü ve hibe/kredi kanalları tek ekranda.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href="#hesaplayici"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1E3A2F] text-white text-sm font-semibold hover:bg-[#2D5A43] transition shadow-xs"
                  >
                    <Calculator className="w-4 h-4" />
                    Ekim & Kazanç Simülatörünü Aç
                    <ArrowRight className="w-4 h-4" />
                  </a>

                  <a
                    href="#destekler"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-[#D4CCB9] text-[#1A241E] text-sm font-semibold hover:border-[#1E3A2F] transition"
                  >
                    <Landmark className="w-4 h-4 text-[#7A2E53]" />
                    Hibe & Kredi Uygunluğunu Sorgula
                  </a>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#55635B]">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#2D5A43]" />
                    ORKÖY %20 Hibe + %80 Faizsiz Kredi
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#2D5A43]" />
                    TAKEP %50–100 Yumru Hibeleri
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#2D5A43]" />
                    Ziraat Sübvansiyonlu Kredi
                  </span>
                </div>
              </div>

              {/* Hero Field Photo Card */}
              <div className="lg:col-span-5">
                <div className="relative rounded-2xl overflow-hidden border border-[#DDD5C4] shadow-md bg-white">
                  <img
                    src="/images/salep-hero.jpg"
                    alt="Yükseltilmiş sırtlarda damla sulama sistemiyle yetiştirilen kültür salebi orkideleri"
                    className="w-full h-[300px] sm:h-[360px] object-cover"
                  />
                  <div className="p-4 bg-white border-t border-[#ECE6D9]">
                    <div className="flex items-center justify-between text-xs font-semibold text-[#1E3A2F]">
                      <span>Kültür Ortamında Sırt (Yastık) Üretimi</span>
                      <span className="font-mono text-[#7A2E53]">Orchis & Serapias</span>
                    </div>
                    <p className="text-xs text-[#55635B] mt-1">
                      25–30 cm yükseltilmiş sırtlar ve damla sulama hatlarıyla her yıl 2–3 kardeş yumru elde edilir.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* 4 Key Metrics Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
              {HERO_METRICS.map((m, idx) => {
                const accentBorder =
                  m.tone === 'amber'
                    ? 'border-l-4 border-l-[#C77D28]'
                    : m.tone === 'plum'
                      ? 'border-l-4 border-l-[#7A2E53]'
                      : 'border-l-4 border-l-[#2D5A43]';

                return (
                  <div
                    key={idx}
                    className={`rounded-2xl bg-white border border-[#E2DAC8] ${accentBorder} p-4 sm:p-5 shadow-2xs`}
                  >
                    <div className="text-xs font-semibold text-[#5C6961]">{m.label}</div>
                    <div className="font-mono text-xl sm:text-2xl font-bold text-[#1A241E] mt-1 tabular-nums">
                      {m.value}
                    </div>
                    <div className="text-xs text-[#65726A] mt-1">{m.sub}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Interactive Cost, Yield & 3-Year Multiplication Calculator */}
        <YieldCalculator />

        {/* Interactive Government Support & Grant Wizard */}
        <SupportWizard />

        {/* Step-by-Step Agronomy Guide, SVG Bed Schematic, Boiling/Drying & 12-Month Calendar */}
        <AgronomyGuide />

        {/* Legal Permit Checklist & Certified Suppliers */}
        <LegalAndSuppliers />

        {/* Concrete Starting Action Plan Banner */}
        <section className="py-12 sm:py-14 bg-[#1E3A2F] text-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#9ED1B3] mb-2">
                  <Calendar className="w-3.5 h-3.5" />
                  Hemen Şimdi Nereden Başlamalısınız?
                </span>
                <h2 className="text-2xl sm:text-3xl font-semibold leading-snug">
                  İlk Kez Salep Ekecekler İçin 5 Adımlı Güvenli Başlangıç Planı
                </h2>
                <p className="mt-2 text-sm text-[#D1E3D8] leading-relaxed">
                  Aralık ayı itibarıyla sonbahar yumru dikim sezonu kapandığı için aceleyle beklemiş yumru almak yerine yeni sezona sıfır hatayla şöyle hazırlanın:
                </p>
              </div>
              <a
                href="#yasal-izin"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-[#1E3A2F] text-sm font-bold hover:bg-[#F3EDE2] transition self-start"
              >
                İzin Kontrol Listesini İşaretle
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 mt-7">
              {[
                {
                  step: '1. İlçe Tarıma Gidin',
                  desc: 'Bitkisel Üretim biriminden güncel BÜGEM tedarikçi listesini ve yerel TAKEP yumru hibesi takvimini öğrenin.',
                },
                {
                  step: '2. ÇKS & Toprak Tahlili',
                  desc: 'Arazinizin ÇKS kaydını açtırın; pH (6,0–7,5) ve su tutmayan süzek yapıyı analizle doğrulayın.',
                },
                {
                  step: '3. Halk Eğitim Kursu',
                  desc: 'Kışın Halk Eğitim Merkezi "Tıbbi ve Aromatik Bitki Yetiştiriciliği" sertifikasını ücretsiz alın.',
                },
                {
                  step: '4. Nisan–Mayıs Siparişi',
                  desc: 'Hasat döneminde TAGEM enstitüleri veya BÜGEM yetkili üreticilerinden faturalı taze yumru ayırtın.',
                },
                {
                  step: '5. Eylül’de 100–250 m² Ekin',
                  desc: 'Haziran’da yanmış gübreyi atın, Eylül’de sırtları çekip EK-1 tutanağıyla ilk anaç parselinizi kurun.',
                },
              ].map((card, i) => (
                <div
                  key={i}
                  className="rounded-xl bg-white/10 border border-white/15 p-4 backdrop-blur-xs"
                >
                  <div className="font-mono text-xs font-bold text-[#9ED1B3] mb-1">
                    {card.step}
                  </div>
                  <p className="text-xs text-[#EAF3EE] leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#14271F] text-[#B8CCC0] py-8 border-t border-white/10 text-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="font-editorial text-sm font-semibold text-white">
              Türkiye Salep Yetiştiriciliği & Devlet Destekleri Rehberi
            </div>
            <p className="mt-1 text-[#8FA899] max-w-xl leading-relaxed">
              Bu rehber; T.C. Tarım ve Orman Bakanlığı Gıda ve Çoğaltım Amaçlı Salep Üretim Talimatı, TAGEM / Ege Tarımsal Araştırma Enstitüsü yetiştiricilik kılavuzları ve 2026–2027 tarımsal destekleme kararları baz alınarak bilgilendirme amacıyla hazırlanmıştır.
            </p>
          </div>
          <div className="text-left sm:text-right text-[#8FA899]">
            <div>Güncel Veri Dönemi: 2026 – 2027</div>
            <div className="mt-0.5">Resmî başvuru mercii: İl / İlçe Tarım ve Orman Müdürlükleri</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
