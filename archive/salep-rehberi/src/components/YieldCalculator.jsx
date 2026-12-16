import { useState, useMemo } from 'react';
import { Calculator, TrendingUp, Coins, Sprout, Info } from 'lucide-react';

const AREA_PRESETS = [
  { label: '100 m² (Başlangıç)', value: 100 },
  { label: '250 m² (Önerilen Deneme)', value: 250 },
  { label: '500 m² (Yarım Dekar)', value: 500 },
  { label: '1.000 m² (1 Dekar)', value: 1000 },
];

function formatTL(num) {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0,
  }).format(Math.round(num));
}

export default function YieldCalculator() {
  const [areaM2, setAreaM2] = useState(250);
  const [densityMode, setDensityMode] = useState('standard'); // 'standard' (~200 kg/da) vs 'intensive' (~600 kg/da)
  const [saleMode, setSaleMode] = useState('dry'); // 'dry' | 'fresh' | 'expand'
  const [grantMode, setGrantMode] = useState('none'); // 'none' | 'takep50' | 'orkoy20'

  const stats = useMemo(() => {
    const decares = areaM2 / 1000;

    // Seed tuber needed (kg): Standard field ~200 kg/decare (20 kg per 100 m2); Intensive spec ~600 kg/decare (60 kg per 100 m2)
    const seedKgPerM2 = densityMode === 'standard' ? 0.2 : 0.6;
    const seedKg = Math.round(areaM2 * seedKgPerM2);
    const estimatedTuberCount = Math.round((seedKg * 1000) / 5); // ~5g avg tuber

    // Certified seed tuber cost (~2.200 TL/kg average certified tuber in 2026)
    const seedUnitCost = 2200;
    const rawSeedCost = seedKg * seedUnitCost;

    // Bed preparation, composted manure/worm castings, drip irrigation, shade net & labor (~55.000 TL per decare)
    const infraAndPrepCost = Math.round(Math.max(8500, decares * 58000));
    const totalGrossSetupCost = rawSeedCost + infraAndPrepCost;

    // Apply grant mode
    let grantAmount = 0;
    let zeroInterestLoan = 0;
    if (grantMode === 'takep50') {
      grantAmount = rawSeedCost * 0.5;
    } else if (grantMode === 'orkoy20') {
      const covered = Math.min(totalGrossSetupCost, 400000);
      grantAmount = covered * 0.2;
      zeroInterestLoan = covered * 0.8;
    }
    const netOutOfPocketYear1 = Math.max(0, totalGrossSetupCost - grantAmount - zeroInterestLoan);
    const effectiveCostYear1 = totalGrossSetupCost - grantAmount;

    // Harvest yield: well-maintained culture yields ~2.8x planted tuber weight per season (~350-550 kg/da standard)
    const multiplicationFactor = 2.8;
    const year1FreshHarvestKg = Math.round(seedKg * multiplicationFactor);

    // Reserve seed for Year 2:
    // Normal mode keeps 1.0x seedKg so same area is replanted at 0 TL seed cost.
    // Expand mode keeps 1.6x seedKg to grow planted area by +60% each year!
    const year1ReservedSeedKg =
      saleMode === 'expand' ? Math.round(seedKg * 1.6) : seedKg;
    const year1SellableFreshKg = Math.max(0, year1FreshHarvestKg - year1ReservedSeedKg);

    // 4.5 kg fresh tuber -> 1 kg boiled & dried çekirdek salep
    const dryConversionRatio = 4.5;
    const freshPricePerKg = 2500; // 2026 conservative midpoint (2.000 - 3.500 TL)
    const dryPricePerKg = 10500; // 2026 conservative midpoint (8.000 - 13.000 TL)

    const calcRevenue = (sellableFreshKg) => {
      if (saleMode === 'fresh') {
        return sellableFreshKg * freshPricePerKg;
      }
      const dryKg = sellableFreshKg / dryConversionRatio;
      return dryKg * dryPricePerKg;
    };

    const year1DryKg = +(year1SellableFreshKg / dryConversionRatio).toFixed(1);
    const year1GrossRevenue = calcRevenue(year1SellableFreshKg);
    const year1NetProfit = year1GrossRevenue - effectiveCostYear1;

    // Year 2 & Year 3 projections (NO new tuber purchase cost! Only annual maintenance ~22.000 TL/da)
    const year2SeedKg = year1ReservedSeedKg;
    const year2AreaFactor = year2SeedKg / seedKg;
    const year2Maintenance = Math.round(Math.max(4000, decares * year2AreaFactor * 22000));
    const year2HarvestKg = Math.round(year2SeedKg * multiplicationFactor);
    const year2ReservedKg = saleMode === 'expand' ? Math.round(year2SeedKg * 1.5) : year2SeedKg;
    const year2SellableFreshKg = Math.max(0, year2HarvestKg - year2ReservedKg);
    const year2Revenue = calcRevenue(year2SellableFreshKg);
    const year2Net = year2Revenue - year2Maintenance;

    const year3SeedKg = year2ReservedKg;
    const year3AreaFactor = year3SeedKg / seedKg;
    const year3Maintenance = Math.round(Math.max(4000, decares * year3AreaFactor * 22000));
    const year3HarvestKg = Math.round(year3SeedKg * multiplicationFactor);
    const year3SellableFreshKg = Math.max(0, year3HarvestKg - year3SeedKg);
    const year3Revenue = calcRevenue(year3SellableFreshKg);
    const year3Net = year3Revenue - year3Maintenance;

    return {
      seedKg,
      estimatedTuberCount,
      rawSeedCost,
      infraAndPrepCost,
      totalGrossSetupCost,
      grantAmount,
      zeroInterestLoan,
      netOutOfPocketYear1,
      effectiveCostYear1,
      year1FreshHarvestKg,
      year1ReservedSeedKg,
      year1SellableFreshKg,
      year1DryKg,
      year1GrossRevenue,
      year1NetProfit,
      years: [
        {
          label: '1. Yıl (Kurulum)',
          cost: effectiveCostYear1,
          revenue: year1GrossRevenue,
          net: year1NetProfit,
          note: 'Anaç yumru + sırt & damla sulama dahil',
        },
        {
          label: '2. Yıl (0 TL Tohum)',
          cost: year2Maintenance,
          revenue: year2Revenue,
          net: year2Net,
          note: 'Kendi ayırdığınız kardeş yumrular dikilir',
        },
        {
          label: '3. Yıl (Tam Kapasite)',
          cost: year3Maintenance,
          revenue: year3Revenue,
          net: year3Net,
          note:
            saleMode === 'expand'
              ? `Alanınız ~${Math.round(areaM2 * year3AreaFactor)} m² büyüklüğe ulaşır`
              : 'Sabit alanda yüksek kâr marjı',
        },
      ],
    };
  }, [areaM2, densityMode, saleMode, grantMode]);

  const maxChartValue = Math.max(
    ...stats.years.flatMap((y) => [y.cost, y.revenue]),
    1
  );

  return (
    <section id="hesaplayici" className="scroll-mt-24 py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-3xl mb-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#E6EFE9] text-[#1E3A2F] mb-3">
            <Calculator className="w-3.5 h-3.5" />
            2026 Piyasa Verileriyle İnteraktif Simülatör
          </span>
          <h2 className="text-2xl sm:text-4xl font-semibold text-[#1A241E] tracking-tight">
            Salep Ekim Maliyeti, Verim ve 3 Yıllık Kazanç Hesaplayıcı
          </h2>
          <p className="mt-2.5 text-[#4E5B53] text-sm sm:text-base leading-relaxed">
            Ekmeyi düşündüğünüz arazi büyüklüğünü ve destek senaryosunu seçin. Salep tarımında en büyük gider olan{' '}
            <strong className="text-[#1A241E]">sertifikalı yumru maliyeti yalnızca ilk yıl yapılır</strong>; 2. yıldan itibaren kendi kardeş yumrularınızla tohum masrafı sıfırlanır.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Controls */}
          <div className="lg:col-span-5 rounded-2xl border border-[#DDD5C4] bg-white p-5 sm:p-6 shadow-xs space-y-6">
            {/* Area Selector */}
            <div>
              <div className="flex items-baseline justify-between mb-2">
                <label htmlFor="area-range" className="text-sm font-semibold text-[#1A241E]">
                  Ekim Alanı Büyüklüğü
                </label>
                <span className="font-mono text-lg font-bold text-[#1E3A2F] tabular-nums">
                  {areaM2.toLocaleString('tr-TR')} m²{' '}
                  <span className="text-xs font-normal text-[#5C6961]">
                    ({(areaM2 / 1000).toLocaleString('tr-TR')} dekar)
                  </span>
                </span>
              </div>

              <input
                id="area-range"
                type="range"
                min={50}
                max={2000}
                step={50}
                value={areaM2}
                onChange={(e) => setAreaM2(Number(e.target.value))}
                className="w-full salep-slider"
              />

              <div className="grid grid-cols-2 gap-2 mt-3">
                {AREA_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setAreaM2(preset.value)}
                    className={`px-3 py-2 rounded-xl text-xs font-medium border text-left transition cursor-pointer ${
                      areaM2 === preset.value
                        ? 'bg-[#1E3A2F] text-white border-[#1E3A2F]'
                        : 'bg-[#FAF7F2] text-[#3B4840] border-[#E3DCCB] hover:border-[#2D5A43]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Density Mode */}
            <div>
              <label className="block text-sm font-semibold text-[#1A241E] mb-2">
                Dikim Sıklığı ve Yumru Planı
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setDensityMode('standard')}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    densityMode === 'standard'
                      ? 'bg-[#EEF4F0] border-[#2D5A43] text-[#1A241E]'
                      : 'bg-[#FAF7F2] border-[#E3DCCB] text-[#4E5B53]'
                  }`}
                >
                  <div className="text-xs font-bold text-[#1E3A2F]">Standart Tarla Sırtı</div>
                  <div className="text-[11px] mt-0.5">~20 kg / 100 m² (200 kg/da) · Dengeli başlangıç bütçesi</div>
                </button>
                <button
                  type="button"
                  onClick={() => setDensityMode('intensive')}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    densityMode === 'intensive'
                      ? 'bg-[#EEF4F0] border-[#2D5A43] text-[#1A241E]'
                      : 'bg-[#FAF7F2] border-[#E3DCCB] text-[#4E5B53]'
                  }`}
                >
                  <div className="text-xs font-bold text-[#1E3A2F]">Yoğun Teknik Şartname</div>
                  <div className="text-[11px] mt-0.5">~60 kg / 100 m² (10×10 cm sık dikim) · Yüksek m² verimi</div>
                </button>
              </div>
            </div>

            {/* Sale Strategy */}
            <div>
              <label className="block text-sm font-semibold text-[#1A241E] mb-2">
                Hasat Değerlendirme Modeli
              </label>
              <div className="space-y-2">
                {[
                  {
                    id: 'dry',
                    title: 'Kuru Çekirdek Salep Satışı (Önerilen)',
                    desc: 'Haşlanıp kurutulmuş yumru (~4,5 kg yaştan 1 kg kuru · Ort. 10.500 TL/kg)',
                  },
                  {
                    id: 'fresh',
                    title: 'Taze (Yaş) Yumru Satışı',
                    desc: 'Kurutma firesi ve işçiliği olmadan doğrudan yaş satış (Ort. 2.500 TL/kg)',
                  },
                  {
                    id: 'expand',
                    title: 'Kademeli Alan Büyütme + Kuru Satış',
                    desc: 'Hasadın daha büyük kısmını tohumluğa ayırarak tarlayı her yıl %50–60 büyütür',
                  },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSaleMode(item.id)}
                    className={`w-full p-3 rounded-xl border text-left transition cursor-pointer ${
                      saleMode === item.id
                        ? 'bg-[#EEF4F0] border-[#2D5A43]'
                        : 'bg-[#FAF7F2] border-[#E3DCCB] hover:border-[#C7BFA9]'
                    }`}
                  >
                    <div className="text-xs font-bold text-[#1A241E]">{item.title}</div>
                    <div className="text-[11px] text-[#55635B] mt-0.5">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Grant Scenario */}
            <div>
              <label className="block text-sm font-semibold text-[#1A241E] mb-2">
                Devlet Desteği Senaryosu
              </label>
              <div className="grid grid-cols-1 gap-2">
                {[
                  { id: 'none', label: 'Özsermaye (Hibesiz Hesapla)' },
                  { id: 'takep50', label: 'İl Tarım TAKEP Projesi (%50 Yumru Hibesi)' },
                  { id: 'orkoy20', label: 'ORKÖY Paketi (%20 Hibe + %80 Faizsiz Kredi)' },
                ].map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGrantMode(g.id)}
                    className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-left transition cursor-pointer ${
                      grantMode === g.id
                        ? 'bg-[#7A2E53] text-white border-[#7A2E53]'
                        : 'bg-[#FAF7F2] text-[#3B4840] border-[#E3DCCB] hover:border-[#7A2E53]/50'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Results & 3-Year Chart */}
          <div className="lg:col-span-7 space-y-5">
            {/* Top Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[#DDD5C4] bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-[#55635B] mb-1">
                  <span>Gerekli Sertifikalı Yumru</span>
                  <Sprout className="w-4 h-4 text-[#2D5A43]" />
                </div>
                <div className="font-mono text-2xl sm:text-3xl font-bold text-[#1A241E] tabular-nums">
                  {stats.seedKg.toLocaleString('tr-TR')} kg
                </div>
                <p className="text-xs text-[#5B6860] mt-1">
                  Yaklaşık <strong className="tabular-nums">{stats.estimatedTuberCount.toLocaleString('tr-TR')}</strong> adet faturalı anaç yumru
                </p>
              </div>

              <div className="rounded-2xl border border-[#DDD5C4] bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-[#55635B] mb-1">
                  <span>1. Yıl Toplam Kurulum Maliyeti</span>
                  <Coins className="w-4 h-4 text-[#B87324]" />
                </div>
                <div className="font-mono text-2xl sm:text-3xl font-bold text-[#1A241E] tabular-nums">
                  {formatTL(stats.effectiveCostYear1)}
                </div>
                <p className="text-xs text-[#5B6860] mt-1">
                  {stats.grantAmount > 0 ? (
                    <span className="text-[#2D5A43] font-semibold">
                      {formatTL(stats.grantAmount)} geri ödemesiz hibe düşüldü
                    </span>
                  ) : (
                    <span>
                      Yumru ({formatTL(stats.rawSeedCost)}) + Sırt, gübre & sulama ({formatTL(stats.infraAndPrepCost)})
                    </span>
                  )}
                </p>
              </div>

              <div className="rounded-2xl border border-[#DDD5C4] bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-[#55635B] mb-1">
                  <span>1. Yıl Tahmini Hasat & Satılabilir Ürün</span>
                  <TrendingUp className="w-4 h-4 text-[#7A2E53]" />
                </div>
                <div className="font-mono text-2xl font-bold text-[#1A241E] tabular-nums">
                  {stats.year1FreshHarvestKg.toLocaleString('tr-TR')} kg{' '}
                  <span className="text-sm font-normal text-[#55635B]">yaş yumru</span>
                </div>
                <p className="text-xs text-[#5B6860] mt-1">
                  <strong className="tabular-nums">{stats.year1ReservedSeedKg} kg</strong> seneye tohumluğa ayrılır →{' '}
                  {saleMode === 'fresh' ? (
                    <strong className="text-[#7A2E53] tabular-nums">
                      {stats.year1SellableFreshKg} kg yaş satış
                    </strong>
                  ) : (
                    <strong className="text-[#7A2E53] tabular-nums">
                      {stats.year1DryKg} kg kuru salep satışı
                    </strong>
                  )}
                </p>
              </div>

              <div className="rounded-2xl border border-[#2D5A43]/30 bg-[#1E3A2F] text-white p-5 shadow-xs">
                <div className="text-xs font-semibold text-[#B9D4C4] mb-1">
                  1. Yıl Tahmini Brüt Ciro & Net Bilanço
                </div>
                <div className="font-mono text-2xl sm:text-3xl font-bold tabular-nums">
                  {formatTL(stats.year1GrossRevenue)}
                </div>
                <p className="text-xs text-[#D5E6DC] mt-1">
                  1. Yıl Net Fark:{' '}
                  <strong className="text-white tabular-nums">
                    {stats.year1NetProfit >= 0 ? '+' : ''}
                    {formatTL(stats.year1NetProfit)}
                  </strong>{' '}
                  (Üstelik tarladaki anaç sermayeniz korunur)
                </p>
              </div>
            </div>

            {/* 3-Year Projection Card */}
            <div className="rounded-2xl border border-[#DDD5C4] bg-white p-5 sm:p-6 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
                <div>
                  <h3 className="text-lg font-semibold text-[#1A241E]">
                    3 Yıllık Maliyet vs. Gelir Projeksiyonu
                  </h3>
                  <p className="text-xs text-[#5B6860]">
                    2. ve 3. yılda yeni yumru alım maliyeti sıfırlandığı için kârlılık sıçrama yapar.
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs font-medium">
                  <span className="inline-flex items-center gap-1.5 text-[#5B6860]">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#D99B52]" /> Yıllık Maliyet
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#1E3A2F]">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#2D5A43]" /> Tahmini Brüt Gelir
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                {stats.years.map((yr) => {
                  const costPct = Math.max(3, Math.round((yr.cost / maxChartValue) * 100));
                  const revPct = Math.max(3, Math.round((yr.revenue / maxChartValue) * 100));

                  return (
                    <div
                      key={yr.label}
                      className="rounded-xl bg-[#FAF7F2] p-3.5 border border-[#EAE3D5]"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                        <div>
                          <span className="text-sm font-bold text-[#1A241E]">{yr.label}</span>
                          <span className="ml-2 text-xs text-[#5E6B63]">{yr.note}</span>
                        </div>
                        <span
                          className={`font-mono text-xs sm:text-sm font-bold tabular-nums px-2.5 py-0.5 rounded-full ${
                            yr.net >= 0
                              ? 'bg-[#E3EFE7] text-[#1E3A2F]'
                              : 'bg-[#F9E9D8] text-[#9A5518]'
                          }`}
                        >
                          Net: {yr.net >= 0 ? '+' : ''}
                          {formatTL(yr.net)}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center gap-3">
                          <span className="w-14 text-[11px] font-medium text-[#637068]">Maliyet</span>
                          <div className="flex-1 h-3 rounded-full bg-[#ECE5D8] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#D99B52] transition-all duration-300"
                              style={{ width: `${costPct}%` }}
                            />
                          </div>
                          <span className="w-24 text-right font-mono text-xs text-[#4E5B53] tabular-nums">
                            {formatTL(yr.cost)}
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="w-14 text-[11px] font-medium text-[#1E3A2F]">Gelir</span>
                          <div className="flex-1 h-3 rounded-full bg-[#ECE5D8] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#2D5A43] transition-all duration-300"
                              style={{ width: `${revPct}%` }}
                            />
                          </div>
                          <span className="w-24 text-right font-mono text-xs font-semibold text-[#1E3A2F] tabular-nums">
                            {formatTL(yr.revenue)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex items-start gap-2.5 text-xs text-[#5B6860] bg-[#F5F0E6] p-3 rounded-xl">
                <Info className="w-4 h-4 text-[#7A2E53] shrink-0 mt-0.5" />
                <p>
                  Hesaplamalar 2026 yılı ortalama sertifikalı yumru (2.200 TL/kg), yaş yumru (2.500 TL/kg) ve kuru çekirdek salep (10.500 TL/kg) fiyatları ile iyi bakım şartlarındaki 2,8x yumru çoğalma katsayısını baz alır. İklim, tür seçimi ve bakım kalitesine göre sonuçlar değişebilir.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
