import { useState } from 'react';
import { Layers, Sprout } from 'lucide-react';

export default function BedDiagram() {
  const [view, setView] = useState('bed');

  return (
    <div className="rounded-2xl border border-[#DDD5C4] bg-white p-5 sm:p-7 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
        <div>
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#2D5A43] mb-1">
            Teknik Saha Şeması · TAGEM / ETAE Standartları
          </span>
          <h3 className="text-xl font-semibold text-[#1A241E]">
            {view === 'bed'
              ? 'Yükseltilmiş Salep Yastığı (Sırtı) Kesiti'
              : 'Toprak Altı Anaç ve Kardeş Yumru Döngüsü'}
          </h3>
        </div>

        <div className="inline-flex rounded-xl bg-[#F3EDE2] p-1 border border-[#E2DAC8] self-start">
          <button
            type="button"
            onClick={() => setView('bed')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
              view === 'bed'
                ? 'bg-[#1E3A2F] text-white shadow-xs'
                : 'text-[#4A5850] hover:text-[#1A241E]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Sırt & Dikim Kesiti
          </button>
          <button
            type="button"
            onClick={() => setView('tuber')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
              view === 'tuber'
                ? 'bg-[#1E3A2F] text-white shadow-xs'
                : 'text-[#4A5850] hover:text-[#1A241E]'
            }`}
          >
            <Sprout className="w-3.5 h-3.5" />
            Kardeş Yumru Oluşumu
          </button>
        </div>
      </div>

      {view === 'bed' ? (
        <div>
          <div className="w-full overflow-x-auto rounded-xl bg-[#FAF7F2] border border-[#E6DFD1] p-3 sm:p-4">
            <svg
              viewBox="0 0 760 310"
              className="w-full min-w-[560px] h-auto"
              role="img"
              aria-label="100 cm genişliğinde ve 25-30 cm yüksekliğinde salep dikim yastığı teknik kesit şeması"
            >
              {/* Sky / Background */}
              <rect x="0" y="0" width="760" height="310" fill="#FAF7F2" rx="8" />

              {/* Top Width Dimension Arrow (100 cm) */}
              <line x1="165" y1="36" x2="595" y2="36" stroke="#1E3A2F" strokeWidth="1.8" />
              <polygon points="165,36 175,31 175,41" fill="#1E3A2F" />
              <polygon points="595,36 585,31 585,41" fill="#1E3A2F" />
              <line x1="165" y1="28" x2="165" y2="118" stroke="#1E3A2F" strokeDasharray="3 3" strokeWidth="1" />
              <line x1="595" y1="28" x2="595" y2="118" stroke="#1E3A2F" strokeDasharray="3 3" strokeWidth="1" />
              <rect x="302" y="21" width="156" height="28" rx="6" fill="#1E3A2F" />
              <text x="380" y="39" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="600">
                Yastık Üstü: 100 cm
              </text>

              {/* Base Subsoil */}
              <path d="M 20 230 L 740 230 L 740 292 L 20 292 Z" fill="#C9B99F" />
              <text x="380" y="276" textAnchor="middle" fill="#4E4231" fontSize="12" fontWeight="600">
                Süzek Alt Toprak Katmanı (Kışın Su Tutmayan Drenajlı Yapı · pH 6,0 – 7,5)
              </text>

              {/* Left & Right Drainage Furrows (Karık) */}
              <path d="M 35 230 Q 85 246 125 230" fill="#7CA7BD" opacity="0.45" />
              <path d="M 635 230 Q 675 246 725 230" fill="#7CA7BD" opacity="0.45" />
              <text x="80" y="220" textAnchor="middle" fill="#355C70" fontSize="11" fontWeight="600">
                Su Tahliye Karığı
              </text>
              <text x="680" y="220" textAnchor="middle" fill="#355C70" fontSize="11" fontWeight="600">
                Su Tahliye Karığı
              </text>

              {/* Raised Soil Bed (Trapezoid mound: height 25-30cm) */}
              <path
                d="M 115 230 L 165 130 L 595 130 L 645 230 Z"
                fill="#8B6E4E"
                stroke="#6E5438"
                strokeWidth="2"
              />
              {/* Organic Topsoil Texture Dots */}
              <circle cx="210" cy="195" r="2.5" fill="#6E5438" />
              <circle cx="290" cy="208" r="2" fill="#A88B68" />
              <circle cx="380" cy="200" r="2.5" fill="#6E5438" />
              <circle cx="465" cy="212" r="2" fill="#A88B68" />
              <circle cx="535" cy="192" r="2.5" fill="#6E5438" />

              {/* Bed Height Dimension (25-30 cm) */}
              <line x1="665" y1="130" x2="665" y2="230" stroke="#7A2E53" strokeWidth="1.8" />
              <polygon points="665,130 660,140 670,140" fill="#7A2E53" />
              <polygon points="665,230 660,220 670,220" fill="#7A2E53" />
              <line x1="598" y1="130" x2="672" y2="130" stroke="#7A2E53" strokeDasharray="3 3" strokeWidth="1" />
              <rect x="676" y="164" width="74" height="32" rx="6" fill="#7A2E53" />
              <text x="713" y="178" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="600">
                25–30 cm
              </text>
              <text x="713" y="190" textAnchor="middle" fill="#F6DCE9" fontSize="9.5">
                Yükseklik
              </text>

              {/* 3 Drip Irrigation Pipes + Planted Tubers */}
              {[235, 380, 525].map((xPos, idx) => (
                <g key={idx}>
                  {/* Drip pipe cross-section on surface */}
                  <circle cx={xPos - 26} cy="128" r="6" fill="#222A27" stroke="#53685E" strokeWidth="1.5" />
                  <path
                    d={`M ${xPos - 26} 136 Q ${xPos - 30} 145 ${xPos - 26} 149 Q ${xPos - 22} 145 ${xPos - 26} 136 Z`}
                    fill="#4FA3D1"
                  />
                </g>
              ))}

              {/* 5 Rows of Planted Tubers (15 cm row spacing) */}
              {[220, 300, 380, 460, 540].map((xPos, idx) => (
                <g key={idx}>
                  {/* Leaf rosette & flower stem above soil */}
                  <path
                    d={`M ${xPos} 130 C ${xPos - 14} 118 ${xPos - 18} 102 ${xPos - 8} 94 C ${xPos - 4} 105 ${xPos - 2} 118 ${xPos} 130 Z`}
                    fill="#3D7A57"
                  />
                  <path
                    d={`M ${xPos} 130 C ${xPos + 14} 118 ${xPos + 18} 102 ${xPos + 8} 94 C ${xPos + 4} 105 ${xPos + 2} 118 ${xPos} 130 Z`}
                    fill="#2D5A43"
                  />
                  <line x1={xPos} y1="130" x2={xPos} y2="74" stroke="#2D5A43" strokeWidth="2.2" />
                  {/* Orchid spike blossoms */}
                  <circle cx={xPos} cy="72" r="4" fill="#933864" />
                  <circle cx={xPos - 4} cy="79" r="3.5" fill="#B2507F" />
                  <circle cx={xPos + 4} cy="79" r="3.5" fill="#B2507F" />
                  <circle cx={xPos} cy="85" r="3.5" fill="#933864" />

                  {/* Underground stem to 5-8cm depth */}
                  <line x1={xPos} y1="130" x2={xPos} y2="164" stroke="#D9CEB8" strokeWidth="2" />

                  {/* Plump cream salep tuber with sprout point UP */}
                  <ellipse
                    cx={xPos}
                    cy="172"
                    rx="9"
                    ry="13"
                    fill="#F2E6CE"
                    stroke="#C7B28B"
                    strokeWidth="1.5"
                  />
                  {/* Daughter tuber */}
                  <ellipse
                    cx={xPos + 11}
                    cy="176"
                    rx="6.5"
                    ry="9.5"
                    fill="#FAF3E3"
                    stroke="#C7B28B"
                    strokeWidth="1.2"
                  />
                </g>
              ))}

              {/* Planting Depth Callout (5-8 cm) */}
              <line x1="184" y1="130" x2="184" y2="174" stroke="#F7EBD2" strokeWidth="1.6" />
              <line x1="179" y1="130" x2="189" y2="130" stroke="#F7EBD2" strokeWidth="1.6" />
              <line x1="179" y1="174" x2="189" y2="174" stroke="#F7EBD2" strokeWidth="1.6" />
              <text x="145" y="156" textAnchor="middle" fill="#FFFDF9" fontSize="10.5" fontWeight="700">
                5–8 cm
              </text>
              <text x="145" y="168" textAnchor="middle" fill="#EFE4CE" fontSize="9.5">
                Derinlik
              </text>

              {/* Row Spacing Callout (10-15 cm) */}
              <line x1="300" y1="202" x2="380" y2="202" stroke="#FFFDF9" strokeWidth="1.5" />
              <text x="340" y="217" textAnchor="middle" fill="#FFFDF9" fontSize="10.5" fontWeight="600">
                Sıra arası: 10–15 cm
              </text>
            </svg>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 text-xs text-[#425048]">
            <div className="rounded-xl bg-[#F6F2E9] p-3 border border-[#E6DFD1]">
              <strong className="block text-[#1A241E] mb-0.5">Neden 25–30 cm Yüksek Sırt?</strong>
              Salep suyu sever ama kök boğazında su göllenirse yumrular birkaç günde çürür. Yükseltilmiş sırt fazla kış yağmurunu yan karıklara tahliye eder.
            </div>
            <div className="rounded-xl bg-[#F6F2E9] p-3 border border-[#E6DFD1]">
              <strong className="block text-[#1A241E] mb-0.5">3 Hat Damla Sulama</strong>
              100 cm’lik yastık üzerine 20 cm damlatıcı aralıklı 3 hat boru çekilir; yağışsız sonbahar ve bahar aylarında kontrollü nem verilir.
            </div>
            <div className="rounded-xl bg-[#F6F2E9] p-3 border border-[#E6DFD1]">
              <strong className="block text-[#1A241E] mb-0.5">Büyüme Ucu Yukarı Bakmalı</strong>
              Yumrular arpacık soğan diker gibi beyaz sürgün ucu yukarı gelecek şekilde 5–8 cm derine elle dikilir ve hemen can suyu verilir.
            </div>
          </div>
        </div>
      ) : (
        <div>
          <div className="w-full overflow-x-auto rounded-xl bg-[#FAF7F2] border border-[#E6DFD1] p-3 sm:p-4">
            <svg
              viewBox="0 0 760 280"
              className="w-full min-w-[540px] h-auto"
              role="img"
              aria-label="Salep orkidesinde anaç yumrudan yeni kardeş yumruların oluşumu şeması"
            >
              <rect x="0" y="0" width="760" height="280" fill="#FAF7F2" rx="8" />
              <line x1="30" y1="115" x2="730" y2="115" stroke="#8B6E4E" strokeWidth="3" strokeDasharray="6 4" />
              <text x="680" y="106" textAnchor="end" fill="#6E5438" fontSize="11" fontWeight="600">
                Toprak Yüzeyi
              </text>

              {/* Stage 1: Autumn Planting */}
              <g transform="translate(130, 0)">
                <text x="0" y="32" textAnchor="middle" fill="#1E3A2F" fontSize="13" fontWeight="700">
                  1. Sonbahar Dikimi (Eylül–Ekim)
                </text>
                <path d="M 0 115 L 0 92" stroke="#3D7A57" strokeWidth="3" strokeLinecap="round" />
                <line x1="0" y1="115" x2="0" y2="160" stroke="#B59E7A" strokeWidth="2.5" />
                <ellipse cx="0" cy="182" rx="18" ry="26" fill="#F3E5C8" stroke="#9C8259" strokeWidth="2" />
                <text x="0" y="186" textAnchor="middle" fill="#5A4628" fontSize="12" fontWeight="700">
                  0
                </text>
                <text x="0" y="232" textAnchor="middle" fill="#425048" fontSize="11">
                  Dikilen dolgun anaç yumru (0)
                </text>
                <text x="0" y="247" textAnchor="middle" fill="#68756D" fontSize="10.5">
                  Sürgün ucu uyanıp yüzeye çıkar
                </text>
              </g>

              {/* Arrow 1 -> 2 */}
              <path d="M 245 175 L 295 175" stroke="#2D5A43" strokeWidth="2" />
              <polygon points="295,175 286,170 286,180" fill="#2D5A43" />

              {/* Stage 2: Early Spring */}
              <g transform="translate(385, 0)">
                <text x="0" y="32" textAnchor="middle" fill="#1E3A2F" fontSize="13" fontWeight="700">
                  2. İlkbahar Gelişimi (Mart)
                </text>
                <path d="M 0 115 C -22 98 -26 75 -10 66 C -4 82 -2 98 0 115 Z" fill="#3D7A57" />
                <path d="M 0 115 C 22 98 26 75 10 66 C 4 82 2 98 0 115 Z" fill="#2D5A43" />
                <line x1="0" y1="115" x2="-14" y2="162" stroke="#9C8259" strokeWidth="2" />
                <line x1="0" y1="142" x2="18" y2="166" stroke="#C7B28B" strokeWidth="2.5" />
                {/* Shrinking mother tuber */}
                <ellipse cx="-16" cy="182" rx="14" ry="22" fill="#C9B38E" stroke="#7D6642" strokeWidth="1.8" />
                <text x="-16" y="186" textAnchor="middle" fill="#4A391E" fontSize="11" fontWeight="700">
                  0
                </text>
                {/* New daughter tuber 1 */}
                <ellipse cx="20" cy="186" rx="16" ry="23" fill="#FAF1DF" stroke="#9C8259" strokeWidth="2" />
                <text x="20" y="190" textAnchor="middle" fill="#1E3A2F" fontSize="12" fontWeight="700">
                  1
                </text>
                <text x="0" y="232" textAnchor="middle" fill="#425048" fontSize="11">
                  Anaç yumru (0) besini aktarır,
                </text>
                <text x="0" y="247" textAnchor="middle" fill="#68756D" fontSize="10.5">
                  yeni sezon yumrusu (1) şişmeye başlar
                </text>
              </g>

              {/* Arrow 2 -> 3 */}
              <path d="M 495 175 L 545 175" stroke="#2D5A43" strokeWidth="2" />
              <polygon points="545,175 536,170 536,180" fill="#2D5A43" />

              {/* Stage 3: Harvest in May */}
              <g transform="translate(635, 0)">
                <text x="0" y="32" textAnchor="middle" fill="#7A2E53" fontSize="13" fontWeight="700">
                  3. Çiçeklenme & Hasat (Nisan–Mayıs)
                </text>
                <path d="M 0 115 C -22 98 -26 78 -10 70 C -4 84 -2 98 0 115 Z" fill="#3D7A57" />
                <path d="M 0 115 C 22 98 26 78 10 70 C 4 84 2 98 0 115 Z" fill="#2D5A43" />
                <line x1="0" y1="115" x2="0" y2="48" stroke="#2D5A43" strokeWidth="2.5" />
                <circle cx="0" cy="48" r="5" fill="#933864" />
                <circle cx="-5" cy="56" r="4" fill="#B2507F" />
                <circle cx="5" cy="56" r="4" fill="#B2507F" />

                {/* Shriveled dark mother tuber */}
                <line x1="0" y1="115" x2="-28" y2="165" stroke="#7D6642" strokeWidth="1.5" />
                <ellipse cx="-30" cy="180" rx="9" ry="17" fill="#8C7353" stroke="#5E4B32" strokeWidth="1.5" strokeDasharray="3 2" />
                <text x="-30" y="184" textAnchor="middle" fill="#FFF" fontSize="10" fontWeight="700">
                  0
                </text>

                {/* Plump daughter tubers 1 & 2 */}
                <line x1="0" y1="138" x2="8" y2="164" stroke="#C7B28B" strokeWidth="2.5" />
                <line x1="0" y1="138" x2="36" y2="168" stroke="#C7B28B" strokeWidth="2.2" />
                <ellipse cx="8" cy="186" rx="17" ry="25" fill="#FFF8EB" stroke="#2D5A43" strokeWidth="2" />
                <text x="8" y="190" textAnchor="middle" fill="#1E3A2F" fontSize="12" fontWeight="700">
                  1
                </text>
                <ellipse cx="40" cy="188" rx="14" ry="21" fill="#FFF8EB" stroke="#7A2E53" strokeWidth="2" />
                <text x="40" y="192" textAnchor="middle" fill="#7A2E53" fontSize="12" fontWeight="700">
                  2
                </text>

                <text x="0" y="232" textAnchor="middle" fill="#1A241E" fontSize="11" fontWeight="600">
                  1 yumru tohumluğa, 1 yumru satışa!
                </text>
                <text x="0" y="247" textAnchor="middle" fill="#68756D" fontSize="10.5">
                  Eski yumru (0) buruşup boşalmıştır
                </text>
              </g>
            </svg>
          </div>

          <div className="mt-4 rounded-xl bg-[#F3EDE2] p-4 border border-[#DED5C3] text-xs sm:text-sm text-[#34423A]">
            <strong className="text-[#1E3A2F]">Kritik Üretici Püf Noktası:</strong> Doğada salep orkidesi yılda çoğunlukla tek yeni yumru yaparken,{' '}
            <em>Serapias vomeracea</em> ve <em>Orchis sancta</em> gibi türler gevşek ve gübreli tarla yastığında{' '}
            <strong>2 ila 3 adet yeni kardeş yumru</strong> oluşturur. Böylece ilk yıl aldığınız yumrudan sonra bir daha dışarıdan tohumluk satın almanıza gerek kalmaz.
          </div>
        </div>
      )}
    </div>
  );
}
