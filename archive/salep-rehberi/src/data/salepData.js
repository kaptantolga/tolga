export const HERO_METRICS = [
  {
    label: 'Doğadan İzinsiz Söküm Cezası',
    value: '699.245 TL',
    sub: '2026 Çevre Kanunu & CITES koruması',
    tone: 'amber',
  },
  {
    label: '1 Dekar (1.000 m²) Yaş Verim',
    value: '300 – 500 kg',
    sub: 'Kuruduğunda yaklaşık 75 – 125 kg çekirdek salep',
    tone: 'green',
  },
  {
    label: '2026 Kuru Salep Piyasa Bandı',
    value: '8.000 – 13.000 TL',
    sub: 'Kilogram fiyatı (Yaş yumru: 2.000 – 3.500 TL/kg)',
    tone: 'plum',
  },
  {
    label: 'İdeal Dikim & Hasat Dönemi',
    value: 'Eylül – Kasım',
    sub: 'Dikim sonbaharda · Hasat Nisan – Haziran çiçeklenmede',
    tone: 'green',
  },
];

export const CULTIVATION_STAGES = [
  {
    id: 'toprak',
    step: '01',
    title: 'Toprak Seçimi ve Yaz Hazırlığı',
    timing: 'Haziran – Ağustos',
    summary:
      'Salep kökleri su birikmesine karşı çok hassastır. Hafif bünyeli, süzek, organik maddece zengin ve pH 6,0–7,5 aralığındaki tınlı-kireçli topraklar idealdir.',
    bullets: [
      'Önce mutlaka toprak analizi yaptırın; ağır killi ve kışın su tutan taban arazilerden kaçının.',
      'Haziran ayında toprak işleme öncesinde dekara 4–5 ton iyice yanmış ahır gübresi (veya 400–500 kg solucan gübresi) homojen şekilde karıştırın.',
      'Yanmamış taze hayvan gübresi kesinlikle kullanmayın; hem yabancı ot tohumu taşır hem de yumrularda mantari çürüklük yapar.',
      'Yaz boyunca toprağı havalandırarak yabancı ot çıkışını azaltın ve gevşek bir tohum yatağı oluşturun.',
    ],
    proTip:
      'Salep orkideleri topraktaki faydalı mikoriza mantarlarıyla ortak yaşar. Bu nedenle ağır kimyasal toprak ilaçlarından ve herbisitlerden uzak durulmalıdır.',
  },
  {
    id: 'sirt-dikim',
    step: '02',
    title: 'Sırt (Yastık) Kurulumu ve Yumru Dikimi',
    timing: 'Eylül – Kasım',
    summary:
      'Kış yağışlarında göllenmeyi önlemek için çilek tarımı gibi yükseltilmiş sırtlar hazırlanır ve sürgün ucu uyanmaya başlayan yumrular elle dikilir.',
    bullets: [
      'Arazide 100 cm genişliğinde, 25–30 cm yüksekliğinde yükseltilmiş yastıklar (sırtlar) oluşturup üst yüzeyini düzleyin.',
      'Her yastığın üzerine 3 hat olacak şekilde 20 cm damlatıcı aralıklı damla sulama boruları serin.',
      'Yumruları sıra arası 10–15 cm, sıra üzeri 5–10 cm mesafeyle, büyüme noktası (sürgün ucu) yukarı bakacak şekilde 5–8 cm derinliğe arpacık soğan diker gibi yerleştirin.',
      'Dikim biter bitmez can suyu vererek yumruların toprakla tam temas etmesini sağlayın (hava boşluğu kalmamalıdır).',
    ],
    proTip:
      'İlk kez başlayacak üreticilere 1 dekar yerine 100 m² – 250 m² deneme ve anaç çoğaltma parseliyle başlamaları, 2. yıldan itibaren kendi yumrularıyla büyümeleri önerilir.',
  },
  {
    id: 'bakim',
    step: '03',
    title: 'Kış – İlkbahar Bakımı ve Zararlı Kontrolü',
    timing: 'Kasım – Nisan',
    summary:
      'Salep suyu sever ancak çamurda boğulmaz. Yabancı ot temizliği tamamen elle yapılır; yumruları kemiren tarla faresi, köstebek ve domuzlara karşı önlem alınır.',
    bullets: [
      'Yabancı otlar yüzlek köklü salep yumrularını sıkıştırmadan, henüz küçükken elle çekilerek temizlenmelidir (çapa yumruyu yaralayabilir).',
      'Kış ve ilkbahar kurak geçerse damla sulama ile toprağı nemli tutun; ilkbahar yumru bağlama döneminde susuzluk verimi ciddi düşürür.',
      'Salyangoz, sümüklü böcek ve danaburnuna karşı biyolojik/mekanik önlemler (kepekli tuzaklar vb.) uygulayın.',
      'Orman kenarı arazilerde yaban domuzu ve köstebek/tarla faresi yumruları çok sever; bahçe çevresinde sağlam tel çit şarttır.',
    ],
    proTip:
      'Güney bakılı ve ilkbaharı erken ısınan ılıman bölgelerde %35–50 gölgeleme filesi kullanmak, bitkinin yeşil kalma süresini uzatarak kardeş yumru iriliğini artırır.',
  },
  {
    id: 'hasat-isleme',
    step: '04',
    title: 'Hasat, Kaynar Sütte Haşlama ve Kurutma',
    timing: 'Nisan – Haziran',
    summary:
      'Hasattan en az 2 hafta önce İlçe Tarım Müdürlüğüne bildirim yapılır. Tam çiçeklenme döneminde şaşula ile sökülen yeni yumrular yıkanır, haşlanır ve gölgede kurutulur.',
    bullets: [
      'Hasat zamanı çiçeklerin alttan üste açtığı tam çiçeklenme evresidir (erken sökümde 8–10 kg yaştan 1 kg kuru çıkarken, ideal zamanda 4–5 kg yaştan 1 kg kuru salep çıkar).',
      'Kökten çıkan koyu/buruşuk yumru geçen yılın ömrünü tamamlamış anaç yumrusudur; dolgun ve açık renkli olanlar yeni sezon yumrularıdır.',
      'Gelecek yıl dikeceğiniz tohumluk yumruları kesinlikle haşlamayın! Serin, havadar oda şartlarında sonbahara kadar saklayın.',
      'Satışlık kuru salep için yumruları bol suyla yıkayın, kaynar süt, ayran veya peynir altı suyunda 10–15 dakika haşlayıp gölge ve havadar ortamda taş gibi sertleşene dek kurutun.',
    ],
    proTip:
      'Ürettiğiniz yumruları Salep Hasat Formu (EK-2) ile nakledebilir; pastane, dondurmacı, aktar veya gıda işleme tesislerine yasal olarak satabilirsiniz. Paketli toz salep markası çıkarmak için ayrıca Gıda İşletme Kaydı gerekir.',
  },
];

export const SALEP_SPECIES = [
  {
    latin: 'Serapias vomeracea',
    turkish: 'Sağırkulağı Orkidesi',
    multiplication: 'Çok Yüksek (2–3 kardeş yumru)',
    regions: 'Marmara, Ege, Karadeniz ve Akdeniz kıyı-geçit kuşağı',
    soil: 'Hafif asidik – nötr, organik maddece zengin tınlı topraklar',
    badge: 'Kültüre En Uygun #1',
    notes:
      'TAGEM enstitülerinin kültüre alma çalışmalarında kardeş yumru oluşturma gücü en yüksek türlerin başında gelir. Çanakkale, Balıkesir, Aydın, Samsun ve Giresun projelerinde en çok tercih edilen türdür.',
  },
  {
    latin: 'Orchis sancta',
    turkish: 'Püren Salebi',
    multiplication: 'Yüksek (1–2 iri yumru)',
    regions: 'Ege, Güney Marmara ve Akdeniz kuşağı',
    soil: 'Kireçli, kumlu-tınlı, iyi drenajlı topraklar',
    badge: 'Yüksek Kalite',
    notes:
      'Ege Tarımsal Araştırma Enstitüsü (Menemen) tarafından tarla şartlarına en iyi uyum sağlayan iki ana türden biri olarak tescil ve damızlık üretiminde öne çıkar.',
  },
  {
    latin: 'Anacamptis pyramidalis',
    turkish: 'Sivri Salep',
    multiplication: 'Orta – Yüksek',
    regions: 'Türkiye genelinde geniş yayılış (kıyıdan orta rakıma)',
    soil: 'Kireççe zengin, güneşli ve süzek yamaç toprakları',
    badge: 'Geniş İklim Uyumu',
    notes:
      'Farklı toprak ve iklim tiplerine adaptasyonu güçlüdür; yüksek glukomannan oranı sayesinde dondurma ve içecek sanayisinde aranan kaliteli yumru verir.',
  },
  {
    latin: 'Orchis papilionacea & O. tridentata',
    turkish: 'Kelebek Orkidesi & Üçdişli Salep',
    multiplication: 'Orta (1–2 yumru)',
    regions: 'Marmara, Ege, İç Batı Anadolu, Akdeniz ve Karadeniz iç kesimleri',
    soil: 'Kireçli-tınlı, kışın su tutmayan süzek topraklar',
    badge: 'Dayanıklı Türler',
    notes:
      'Bakanlık teknik şartnamelerinde izinli türler listesinde yer alır; geçit bölgelerinde soğuğa karşı dirençleri iyidir.',
  },
];

export const MONTHLY_CALENDAR = [
  {
    month: 'Ocak',
    index: 1,
    phase: 'Kış Gelişimi & Eğitim',
    fieldWork: 'Rozet yapraklar toprak üstündedir. Sırt aralarında su birikintisi olup olmadığını kontrol edin.',
    officialWork: 'Yeni başlayacaklar için Halk Eğitim Merkezi "Tıbbi ve Aromatik Bitki Yetiştiriciliği" kurs başvurusu ve Ziraat/ORKÖY kredi araştırması.',
  },
  {
    month: 'Şubat',
    index: 2,
    phase: 'Rozet Büyümesi & Ot Kontrolü',
    fieldWork: 'Hafif ısınmayla birlikte çıkmaya başlayan yabancı otları yumruyu oynatmadan elle temizleyin.',
    officialWork: 'İl/İlçe Tarım Müdürlüklerinin bahar dönemi TAKEP / KDAKP hibe duyurularını takip edin.',
  },
  {
    month: 'Mart',
    index: 3,
    phase: 'Yeni Yumru Bağlama Başlangıcı',
    fieldWork: 'Toprak altında yeni kardeş yumrular şişmeye başlar. Yağış yetersizse damla sulama ile nem takviyesi yapın; salyangoz kontrolü sağlayın.',
    officialWork: 'Üretim yapacağınız yıl için sertifikalı yumru/fide ön sipariş görüşmelerine başlayın.',
  },
  {
    month: 'Nisan',
    index: 4,
    phase: 'Çiçeklenme & Erken Bölge Hasadı',
    fieldWork: 'Sahil kuşağında çiçeklenme başlar. Hasattan en az 14 gün önce İlçe Tarıma resmi bildirim yapın; alçak rakımlarda hasat başlar.',
    officialWork: 'EK-2 Salep Hasat Formu tutanağının tutulması (erken bölgeler).',
  },
  {
    month: 'Mayıs',
    index: 5,
    phase: 'Ana Hasat & Haşlama Dönemi',
    fieldWork: 'Çoğu bölgede tam çiçeklenme ve ana hasat ayıdır. Anaç (tohumluk) yumruları ayırın, satışlık olanları yıkayıp kaynar sütte 10–15 dk haşlayın.',
    officialWork: 'İl/İlçe Tarım gözetiminde hasat tespiti ve yeni sezon için BÜGEM yetkili üreticilerden faturalı yumru temini.',
  },
  {
    month: 'Haziran',
    index: 6,
    phase: 'Yüksek Rakım Hasadı & Tarla Gübreleme',
    fieldWork: 'Serin yaylalarda (Kastamonu vb.) hasat tamamlanır, yumrular gölgede kurutulur. Yeni ekilecek tarlaya dekara 4–5 ton yanmış ahır gübresi karıştırılır.',
    officialWork: 'Toprak analizi yaptırılması ve gelecek sezon ÇKS güncelleme hazırlığı.',
  },
  {
    month: 'Temmuz',
    index: 7,
    phase: 'Yumru Uyku (Dormansi) & Toprak Dinlendirme',
    fieldWork: 'Tohumluk yumrular serin, karanlık ve havadar kasalarda uyku halindedir; çürüme kontrolü yapın. Tarlayı sürerek yabancı otları kırın.',
    officialWork: 'KKYDP / TKDK yatırım çağrılarının ve faturalı yumru tedarik sözleşmelerinin takibi.',
  },
  {
    month: 'Ağustos',
    index: 8,
    phase: 'Sürgün Uyanışı & Son Tarla Hazırlığı',
    fieldWork: 'Ağustos sonu geceler serinlediğinde kasadaki yumrularda beyaz sürgün uçları uyanır. Tarlayı son kez işleyip kesekleri kırın.',
    officialWork: 'Yumru faturanızı ve parsel bilgilerinizi hazırlayarak EK-1 Salep Üretimi Başvuru dosyasını oluşturun.',
  },
  {
    month: 'Eylül',
    index: 9,
    phase: 'Sırt (Yastık) Çekimi & Erken Dikim',
    fieldWork: '25–30 cm yüksekliğinde, 100 cm genişliğinde sırtları oluşturun, damla sulamayı döşeyin ve Eylül ortasından itibaren dikime başlayın.',
    officialWork: 'Ekim öncesi İlçe Tarım Müdürlüğüne EK-1 Başvuru Formu ve yumru faturası ibrazı; teknik personelin yerinde dikim tespiti.',
  },
  {
    month: 'Ekim',
    index: 10,
    phase: 'Ana Yumru Dikim Ayı',
    fieldWork: 'Türkiye genelinde en ideal yumru dikim ayıdır (10–15 cm sıra arası, 5–10 cm sıra üzeri, 5–8 cm derinlik + can suyu).',
    officialWork: 'ÇKS yeni üretim yılı başvuruları ve dikim tespit tutanağının tamamlanması.',
  },
  {
    month: 'Kasım',
    index: 11,
    phase: 'Geç Dikim & Kış Öncesi Çıkış',
    fieldWork: 'Ilıman kıyı bölgelerinde dikimin son haftalarıdır. Erken dikilen yumrular toprak yüzüne ilk yeşil yapraklarını çıkarır.',
    officialWork: 'ÇKS kayıt güncellemeleri ve tel çit / drenaj kanalı kontrolleri.',
  },
  {
    month: 'Aralık',
    index: 12,
    isCurrentMonth: true,
    phase: 'Şu Anki Ay: Planlama, Sertifika & Kış Koruma',
    fieldWork: 'Dikilmiş parsellerde kış yağmurlarında su göllenmesini önleyin. Yeni başlayacaksanız beklemiş/zayıflamış yumru dikmek yerine gelecek Eylül için hazırlık yapın.',
    officialWork: 'İlçe Tarımdan BÜGEM tedarikçi listesini alın, Halk Eğitim kursuna yazılın, ÇKS ve toprak analizinizi tamamlayıp Nisan–Mayıs taze yumru siparişinizi bağlayın.',
  },
];

export const GOVERNMENT_SUPPORTS = [
  {
    id: 'takep-yerel',
    title: 'İl/İlçe Tarım Yerel Yumru Hibeleri (TAKEP & KDAKP)',
    institution: 'Tarım ve Orman Bakanlığı · İl/İlçe Müdürlükleri',
    rateBadge: '%50 – %100 Hibe',
    maxAmount: 'Proje bazlı ayni yumru desteği (Örn. 40 – 100 kg/üretici)',
    requiresForestVillage: false,
    requiresCks: true,
    youthBonus: true,
    womenBonus: true,
    scopes: ['ekim'],
    description:
      'Tarım Arazilerinin Kullanımının Etkinleştirilmesi Projesi (TAKEP), Kırsal Dezavantajlı Alanlar Kalkınma Projesi (KDAKP) ve İl Özel İdare bütçeleriyle çiftçilere %50 ila %100 hibeli sertifikalı salep yumrusu dağıtılmaktadır.',
    requirements: [
      'Güncel ÇKS kaydının bulunması',
      'İlgili İl veya İlçe Tarım Müdürlüğünün o yıl salep demonstrasyon/geliştirme çağrısı açmış olması',
      '40 yaş altı genç çiftçilere ve kadın üreticilere puanlamada öncelik verilir',
    ],
    warning:
      'Her ilde aynı anda açılmaz; Mart–Mayıs veya sonbahar öncesi kendi İl/İlçe Tarım Müdürlüğünüzün duyurularını bizzat sormanız gerekir.',
  },
  {
    id: 'orkoy',
    title: 'ORKÖY Salep Yetiştiriciliği Kredi & Hibe Paketi',
    institution: 'Orman Genel Müdürlüğü (OGM · ORKÖY)',
    rateBadge: '%20 Hibe + %80 Faizsiz Kredi',
    maxAmount: 'Örnek 2026 paketi: 400.000 TL (80.000 TL Hibe + 320.000 TL Faizsiz Kredi)',
    requiresForestVillage: true,
    requiresCks: false,
    youthBonus: false,
    womenBonus: true,
    scopes: ['ekim'],
    description:
      '2026 yılında Türkiye’de ilk kez ORKÖY ekonomik destek kapsamına alınan salep projesiyle, doğal orkide baskısını azaltmak ve orman köylüsüne yüksek gelir kapısı açmak için hibe + sıfır faizli kredi sağlanmaktadır.',
    requirements: [
      'Orman köyü statüsündeki yerleşimde en az 1 yıldır ikamet ediyor olmak',
      'Bölgedeki Orman İşletme Müdürlüğünün yıllık ORKÖY programında salep kontenjanı bulunması',
      'Başvurular e-Devlet (edevlet.ogm.gov.tr) veya ilgili Orman İşletme Müdürlüğü üzerinden yapılır',
    ],
    warning:
      'Yalnızca orman köylerinde ikamet eden vatandaşlar ve tarımsal kalkınma kooperatifleri yararlanabilir.',
  },
  {
    id: 'ziraat-subvansiyon',
    title: 'Hazine Faiz Destekli Tıbbi & Aromatik Bitki ve Genç/Kadın Çiftçi Kredisi',
    institution: 'Ziraat Bankası · Ziraat Katılım · Tarım Kredi Koop.',
    rateBadge: '%50 – %100 Faiz İndirimi',
    maxAmount: 'Genç/Kadın Çiftçi: 2,5 – 3 Milyon TL · Genel Üst Limit: 30 Milyon TL',
    requiresForestVillage: false,
    requiresCks: true,
    youthBonus: true,
    womenBonus: true,
    scopes: ['ekim', 'sera', 'isleme'],
    description:
      'Tıbbi ve aromatik bitki yetiştiriciliğinde standart %50 Hazine faiz/kâr payı indirimine ek olarak; genç çiftçi (≤40 yaş +%15), kadın çiftçi (+%15), basınçlı sulama (+%10) ve sözleşmeli üretim (+%15) kriterleriyle %80–%100 (sıfır faiz) seviyesine kadar indirim uygulanabilmektedir.',
    requirements: [
      'ÇKS kaydı ve onaylı salep üretim projesi / faturalı yumru proforması',
      'Halk Eğitim Merkezi veya üniversite onaylı resmî "Tıbbi ve Aromatik Bitki Yetiştiriciliği" sertifikası',
      'Banka kredi yeterliliği ve teminat/KGF şartlarının sağlanması (ödemeler doğrudan faturalı tedarikçiye yapılır)',
    ],
    warning:
      'Bu bir banka kredisidir (anapara vadeyle geri ödenir). Özel danışmanlık şirketlerinin parayla sattığı sertifikalar geçersizdir; yalnızca Halk Eğitim veya üniversite belgesi kabul edilir.',
  },
  {
    id: 'tkdk-ipard',
    title: 'TKDK – IPARD III (M7 Çiftlik Faaliyetlerinin Çeşitlendirilmesi)',
    institution: 'Tarımsal ve Kırsal Kalkınmayı Destekleme Kurumu (TKDK)',
    rateBadge: '%50 – %75 Hibe',
    maxAmount: '5.000 € – 500.000 € proje bütçesi',
    requiresForestVillage: false,
    requiresCks: true,
    youthBonus: true,
    womenBonus: true,
    scopes: ['ekim', 'sera', 'isleme'],
    description:
      'Açık veya kapalı alanda tıbbi ve aromatik bitki yetiştiriciliği, sera kurulumu, makine-ekipman, kurutma fırını, öğütme ve paketleme yatırımlarına AB eş finansmanlı geri ödemesiz hibe verilir.',
    requirements: [
      '18–65 yaş aralığında olmak, vadesi geçmiş vergi/SGK borcu bulunmamak',
      'Başvurudan önce ÇKS kaydının uyumlu olması ve tarım diploması veya 3 yıl tarımsal tecrübe şartı',
      'Yatırım tamamlandıktan sonra işletmeyi 5 yıl boyunca faal tutma taahhüdü',
    ],
    warning:
      'ALTIN KURAL: TKDK ile resmî hibe sözleşmesi imzalanmadan önce yapılan hiçbir harcama veya kesilen fatura hibe kapsamına alınmaz!',
  },
  {
    id: 'kkydp-sulama',
    title: 'KKYDP Ekonomik Yatırımlar & Bireysel Basınçlı Sulama Hibesi',
    institution: 'Tarım ve Orman Bakanlığı · Tarım Reformu Genel Müdürlüğü',
    rateBadge: '%50 – %70 Hibe',
    maxAmount: 'Altyapı/İşleme çağrı limitlerine göre %50–%70 geri ödemesiz destek',
    requiresForestVillage: false,
    requiresCks: true,
    youthBonus: true,
    womenBonus: true,
    scopes: ['isleme', 'sera', 'ekim'],
    description:
      'Bireysel Sulama Sistemlerinin Desteklenmesi kapsamında damla sulama kurulumuna %50; KKYDP kapsamında ise tıbbi ve aromatik bitkilerin kurutulması, işlenmesi, depolanması ve paketlenmesi tesislerine %50–%70 hibe sağlanır.',
    requirements: [
      'Bakanlığın yıllık başvuru takviminde (www.tarimorman.gov.tr) online proje başvurusu yapılması',
      'Sulama hibesi için yasal su kaynağı izni ve onaylı damla sulama projesi',
    ],
    warning:
      'KKYDP doğrudan küçük tarla yumru alımı için değil; sulama altyapısı, sera, kurutma, işleme ve paketleme yatırımları için uygundur.',
  },
  {
    id: 'bitkisel-temel',
    title: '2026–2027 Yeni Model Bitkisel Üretim Temel & Geliştirme Desteği',
    institution: 'Tarım ve Orman Bakanlığı (BÜGEM)',
    rateBadge: '367 TL/da (2026) · 442 TL/da (2027)',
    maxAmount: 'Alan bazlı yıllık nakdi destek + Organik / İyi Tarım ilaveleri',
    requiresForestVillage: false,
    requiresCks: true,
    youthBonus: true,
    womenBonus: true,
    scopes: ['ekim', 'sera'],
    description:
      'Eylül 2026 Cumhurbaşkanı Kararı güncellemesiyle "Diğer Ürünler (1,0 katsayı)" grubundaki temel destek dekara 2026 üretim yılı için 367 TL, 2027 yılı için 442 TL’ye yükseltilmiştir. Organik tarım, iyi tarım ve katı organik gübre kullanımında ek ödeme yapılır.',
    requirements: [
      'ÇKS kaydının ilgili üretim yılında aktif olması ve Tebliğdeki asgari toplam tarım arazisi şartının sağlanması',
      'Kapalı ortam kayıt sistemine (KOBÜKS) kayıtlı genç ve kadın çiftçilere ilave katsayı desteği uygulanır',
    ],
    warning:
      'Alan bazlı yıllık mazot/gübre karşılığı destektir; yumru yatırım maliyetini tek başına karşılamaz ancak kayıtlı üretimin standart kazanımıdır.',
  },
];

export const LEGAL_CHECKLIST = [
  {
    id: 'cks',
    title: 'Tapu / Kira Sözleşmesi ve Güncel ÇKS Kaydı',
    detail: 'Üretim yapacağınız parselin Çiftçi Kayıt Sistemi’ne (ÇKS) adınıza kayıtlı olduğundan emin olun.',
    phase: 'Hazırlık',
  },
  {
    id: 'toprak-analizi',
    title: 'Toprak Analizi (pH 6,0–7,5 & Drenaj Kontrolü)',
    detail: 'Yetkili laboratuvarda toprak tahlili yaptırın; kışın su tutmayan süzek yapıyı doğrulayın.',
    phase: 'Hazırlık',
  },
  {
    id: 'sertifika',
    title: 'Halk Eğitim "Tıbbi ve Aromatik Bitki Yetiştiriciliği" Belgesi',
    detail: 'Kredi ve hibe önceliği için yalnızca Halk Eğitim Merkezi veya üniversite onaylı resmî kurs belgesi alın.',
    phase: 'Hazırlık',
  },
  {
    id: 'faturali-yumru',
    title: 'TAGEM veya BÜGEM Listesinden Faturalı Yumru/Fide Alımı',
    detail: 'Faturada mutlaka salep orkidesinin Latince tür adı ve alınan adet/kg miktarı açıkça yazmalıdır.',
    phase: 'Tedarik',
  },
  {
    id: 'ek1-basvuru',
    title: 'Ekim Öncesi EK-1 Salep Üretimi Başvuru Formu Teslimi',
    detail: 'Yumru faturası, ÇKS belgesi ve EK-1 formu ile ekimden önce İl/İlçe Tarım ve Orman Müdürlüğüne başvurun.',
    phase: 'Resmî İzin',
  },
  {
    id: 'yerinde-tespit',
    title: 'Müdürlük Teknik Personelinin Dikim Tespit Tutanağı',
    detail: 'İlçe Tarım görevlileri tarlayı ve yumru miktarını yerinde kontrol ederek resmi kayıt altına alır.',
    phase: 'Ekim',
  },
  {
    id: 'hasat-bildirimi',
    title: 'Hasattan En Az 2 Hafta (14 Gün) Önce Resmi Bildirim',
    detail: 'Nisan–Haziran hasadından en az 14 gün önce İlçe Tarım Müdürlüğüne yazılı bildirimde bulunun.',
    phase: 'Hasat',
  },
  {
    id: 'ek2-hasat-formu',
    title: 'EK-2 Salep Hasat Formu ile Nakliye ve Satış / Anaç Parsel',
    detail: 'Hasat edilen miktar EK-2 formuna işlenir. Nakliye ve satış yalnızca bu formdaki miktar kadar yasal olarak yapılır.',
    phase: 'Pazarlama',
  },
];

export const CERTIFIED_SUPPLIERS = [
  {
    name: 'Ege Tarımsal Araştırma Enstitüsü Müdürlüğü (ETAE)',
    type: 'TAGEM Kamu Enstitüsü',
    city: 'İzmir (Menemen)',
    region: 'Ege',
    note: 'Türkiye’de kültür salebi (Orchis sancta, Serapias vomeracea) araştırmalarının merkez kurumu; damızlık yumru ve eğitim broşürü kaynağı.',
  },
  {
    name: 'Karadeniz Tarımsal Araştırma Enstitüsü Müdürlüğü',
    type: 'TAGEM Kamu Enstitüsü',
    city: 'Samsun (Tekkeköy)',
    region: 'Karadeniz',
    note: 'Karadeniz ve geçit kuşağına uyumlu salep türleri üzerinde kamu AR-GE ve üretim materyali çalışmaları yürütür.',
  },
  {
    name: 'Batı Akdeniz Tarımsal Araştırma Enstitüsü (BATEM)',
    type: 'TAGEM Kamu Enstitüsü',
    city: 'Antalya',
    region: 'Akdeniz',
    note: 'Tıbbi ve aromatik bitkiler ile Akdeniz/yayla kuşağı orkide türleri üzerine uzmanlaşmış bakanlık enstitüsü.',
  },
  {
    name: 'Kazdağı Sahlep Yetiştiriciliği (Murat Kılınç) & Karesi Salep-Safran',
    type: 'BÜGEM İlanlı Üretici',
    city: 'Balıkesir (Edremit / Altınoluk)',
    region: 'Marmara',
    note: 'Çanakkale ve Güney Marmara’ya en yakın BÜGEM listesi kayıtlı çoğaltım materyali üreticileri arasında yer alır.',
  },
  {
    name: 'Salpera Gıda Tarım Ltd. Şti. & Gülcan Ablanın Köy Sofrası',
    type: 'BÜGEM İlanlı Üretici',
    city: 'Balıkesir (Gönen / Altınoluk)',
    region: 'Marmara',
    note: 'Güney Marmara iklimine adapte yumru üretimi yapan BÜGEM listesinde kayıtlı işletmeler.',
  },
  {
    name: 'Trakya Salep ve Tarımsal Biyoteknoloji AR-GE Ltd. Şti. & Halime Sever İbiş',
    type: 'BÜGEM / Biyoteknoloji',
    city: 'Tekirdağ (Çorlu / Ergene)',
    region: 'Marmara',
    note: 'Trakya ve Marmara bölgesinde kayıtlı salep çoğaltım materyali ve doku kültürü/üretim çalışmaları.',
  },
  {
    name: 'Aydın Fidan ve Süs Bitkileri Üreticileri Koop. & Kayıtlı Üreticiler',
    type: 'BÜGEM Kooperatif / Üretici',
    city: 'Aydın (Efeler / Nazilli / Kuyucak / Kuşadası)',
    region: 'Ege',
    note: 'Aydın ili BÜGEM listesinde birden fazla kayıtlı üretici ve kooperatif barındıran önemli yumru tedarik merkezidir.',
  },
  {
    name: 'Muğla Salep Üreticileri Birliği',
    type: 'BÜGEM Üretici Birliği',
    city: 'Muğla (Menteşe)',
    region: 'Ege',
    note: 'Muğla ve çevresinde kayıtlı üretici birliği çatısı altında belgeli üretim ve teknik dayanışma.',
  },
  {
    name: 'Samsun İli ve İlçeleri Salep Üreticileri Birliği & 19 Mayıs / Atakum Üreticileri',
    type: 'BÜGEM Üretici Birliği',
    city: 'Samsun (19 Mayıs / Atakum / İlkadım)',
    region: 'Karadeniz',
    note: 'Türkiye’de kültür salebi üretiminin en yoğun olduğu merkezlerden biri; çok sayıda kayıtlı üretici mevcuttur.',
  },
  {
    name: 'Çoban Tarım (Bucak) & Abalıoğlu Salep (Devrek)',
    type: 'BÜGEM İlanlı Üretici',
    city: 'Burdur (Bucak) & Zonguldak (Devrek)',
    region: 'Akdeniz / Karadeniz',
    note: 'Bucak (meşhur Bucak salebi havzası) ve Batı Karadeniz Devrek bölgesinde kayıtlı üreticiler.',
  },
];
