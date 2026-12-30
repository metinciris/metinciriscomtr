export interface GuideTopic {
  id: string;
  title: string;
  description: string;
  // Match the normalized title, never the full text. Curated issue IDs take precedence.
  match?: string;
  exclude?: string;
  issueNumbers?: number[];
}
export interface GuideSection {
  id: string;
  title: string;
  subtitle: string;
  introduction: string;
  topics: GuideTopic[];
  card?: { image: string; color: string };
  resources?: { title: string; href: string }[];
}
export const GUIDE_ROOT = '/baktigim-biyopsiler/';
export const GUIDE_NOTICE = 'Bu rehber, sitedeki seçili patoloji yazılarının organ ve inceleme alanına göre düzenlenmiş bir okuma yoludur. Eksiksiz bir tümör sınıflaması veya WHO dizini değildir. Hastaya özgü tanı ve tedavi kararı yerine geçmez.';
export const GUIDE_REFERENCES = [
  { title: 'NCI – Patoloji raporları hakkında genel bilgi', href: 'https://www.cancer.gov/about-cancer/diagnosis-staging/diagnosis/pathology-reports-fact-sheet' },
  { title: 'IARC – WHO Tümör Sınıflaması (resmî kaynak)', href: 'https://whobluebooks.iarc.who.int/' },
];
const topic = (id: string, title: string, description: string, match?: string, issueNumbers: number[] = [], exclude?: string): GuideTopic =>
  ({ id, title, description, match, issueNumbers, exclude });
export const GUIDE_SECTIONS: GuideSection[] = [
  {
    id: 'endokrin', title: 'Endokrin sistem patolojisi', subtitle: 'Tiroid, paratiroid, hipofiz ve adrenal bez',
    card: { image: '/img/endocrine_pathology.avif', color: '#8E44AD' },
    introduction: 'Endokrin bezlerden alınan doku ve hücrelerin mikroskopla incelenmesidir. Nodüllerin yapısı, iyi veya kötü huylu oluşumlar ve gerektiğinde yardımcı boyamalar değerlendirilir. Tiroid tümörleri, paratiroid lezyonları ve diğer endokrin organlar farklı özelliklere sahiptir.',
    topics: [
      topic('tiroid', 'Tiroid: nodüller, adenomlar ve karsinomlar', 'Foliküler yapılar, papiller, medüller ve diğer tiroid tümörlerine ilişkin tanısal okumalar.', '\\b(tiroid\\w*|thyroid\\w*|niftp)\\b', [1324,1196,1195,1207], '\\b(tiroid benzeri|taklit eden papiller renal|renal hucreli karsinom|paratiroid\\w*)\\b'),
      topic('paratiroid', 'Paratiroid', 'Hiperplazi, adenom ve paratiroid tümörlerinde doku incelemesi.', '\\b(paratiroid\\w*|parathyroid\\w*)\\b', [1120]),
      topic('hipofiz', 'Hipofiz', 'Hipofiz nöroendokrin tümörleri ve diğer hipofiz bölgesi lezyonları.', '\\b(hipofiz\\w*|pituitary|pituiter|pitnet)\\b'),
      topic('adrenal', 'Adrenal bez ve paraganglioma', 'Adrenal korteks ve medulla kökenli oluşumlar; feokromositoma ve paraganglioma.', '\\b(adrenal\\w*|feokromositom\\w*|pheochromocytom\\w*|paragangliom\\w*)\\b', [1383], '\\b(kauda ekuina|cauda equina)\\b'),
    ],
  },
  {
    id: 'sitopatoloji', title: 'Sitopatoloji', subtitle: 'İnce iğne aspirasyonu ve hücre örnekleri',
    card: { image: '/img/cytopathology.avif', color: '#E74C3C' },
    introduction: 'Hücrelerin tek tek veya küçük kümeler halinde incelendiği patoloji alanıdır. İnce iğne aspirasyonu, yaymalar ve sıvılardan elde edilen hücre örnekleri değerlendirilebilir. Örneğin yeterliliği ve raporun hangi klinik soruyu yanıtladığı önem taşır.',
    topics: [
      topic('tiroid-iiab', 'Tiroid ve paratiroid İİAB', 'Tiroid nodülü aspirasyonu, Bethesda ve sitolojik ayırıcı tanı.', '\\b(tiroid|paratiroid)\\b.*\\b(iiab|aspirasyon\\w*|sitoloji\\w*|bethesda)\\b|\\bbethesda\\b.*\\btiroid\\b', [1242,1227,1292,1388,17]),
      topic('tukuruk', 'Tükürük bezi ve lenf düğümü sitolojisi', 'Milan sistemi, lenf düğümü örneklemesi ve hücre bloğu.', '\\b(milan|tukuruk bezi sitoloji\\w*|lenf nodu sitoloji\\w*)\\b', [968,521,1174]),
      topic('diger-ornekler', 'Diğer hücre ve sıvı örnekleri', 'Seröz sıvı, idrar, servikal ve diğer sitolojik örneklerin değerlendirilmesi.', '\\b(sitoloji\\w*|sitopatoloji\\w*|yokohama|paris sistemi|iiab|smear)\\b', [1310,1300,1234,1213,1407,1409]),
    ],
  },
  {
    id: 'bas-boyun', title: 'Baş-boyun patolojisi', subtitle: 'Ağız, çene, tükürük bezleri, burun ve larinks',
    card: { image: '/img/bas-boyun-patolojisi.avif', color: '#27AE60' },
    introduction: 'Baş ve boyun bölgesindeki mukoza, tükürük bezleri ve çene dokularından alınan örnekleri kapsar. Enflamatuvar lezyonların, iyi huylu oluşumların ve farklı tümörlerin birbirinden ayrılması için doku yapısı ve yardımcı testler birlikte değerlendirilir.',
    topics: [
      topic('tukuruk-bezleri', 'Tükürük bezi tümörleri', 'Warthin tümörü, pleomorfik adenom, mukoepidermoid, adenoid kistik ve diğer tükürük bezi karsinomları.', '\\b(tukuruk bezi\\w*|parotis\\w*|warthin|pleomorfik adenom\\w*|adenoid kistik karsinom|polimorf adenokarsinom)\\b', [1399,1190,1186,1090,20], '\\b(meme|pankreas|kutan[eo]z)\\b'),
      topic('sinonazal', 'Sinonazal bölge ve nazofarenks', 'Burun ve paranazal sinüs lezyonları, papillomlar ve karsinomlar.', '\\b(sinonazal\\w*|nazofaren\\w*|paranazal\\w*|nazal polip\\w*|snuc|olfaktor noroblastom\\w*)\\b', [1298,1254,1356]),
      topic('agiz-cene', 'Ağız, çene ve odontojenik lezyonlar', 'Oral displaziler, oral karsinom, ameloblastom ve odontojenik kistler.', '\\b(oral|ameloblastom\\w*|odontojen\\w*|agiz ve cene|gnatik)\\b', [1396,1250,1193,729,1081]),
      topic('larinks', 'Larinks ve orofarenks', 'Larinks ve orofarenks dokularındaki reaktif, displastik ve tümöral değişiklikler.', '\\b(larink\\w*|larenks\\w*|orofaren\\w*|bas boyun\\w*)\\b', [1201]),
    ],
  },
  {
    id: 'hepatobiliyer-pankreas', title: 'Hepatobiliyer sistem ve pankreas', subtitle: 'Karaciğer, safra yolları, safra kesesi ve pankreas',
    card: { image: '/img/hepatobiliyer-pankreas.avif', color: '#E74C3C' },
    introduction: 'Bu alan karaciğerin tümör dışı hastalıklarını, karaciğer ve safra yolları tümörlerini ve pankreas lezyonlarını kapsar. Biyopsilerde doku mimarisi, enflamasyon, fibrozis ve tümör özellikleri klinik bilgilerle birlikte yorumlanır.',
    topics: [
      topic('karaciger', 'Karaciğer: tümör dışı hastalıklar ve tümörler', 'Hepatit, steatoz, siroz, hepatoselüler tümörler ve karaciğerde diğer lezyonlar.', '\\b(karaciger\\w*|hepatosel\\w*|hepatit\\w*|siroz\\w*|steatoz\\w*)\\b', [1353,1263,1077]),
      topic('safra', 'Safra kesesi ve safra yolları', 'Safra yolu lezyonları ve karsinomlar, intrakolesistik neoplaziler.', '\\b(safra kesesi\\w*|safra yol\\w*|kolanji[oy]\\w*|intrakolesistik\\w*)\\b', [1329,1291,889]),
      topic('pankreas', 'Pankreas tümörleri ve kistik lezyonlar', 'Duktal, asiner, nöroendokrin ve kistik pankreas lezyonlarına ilişkin okumalar.', '\\b(pankreas\\w*|ipmn|panin)\\b', [1226,1185,1311,1160,1088]),
    ],
  },
  {
    id: 'uriner', title: 'Nefropatoloji, böbrek, mesane, prostat ve testis', subtitle: 'Böbreğin tıbbi hastalıkları ve ürogenital tümörler',
    card: { image: '/img/nefropatoloji.avif', color: '#1BA1E2' },
    introduction: 'Böbrek biyopsileri tümör dışı böbrek hastalıklarında da kullanılır. Böbrek, mesane, prostat ve testis tümörlerinin değerlendirilmesinde ise farklı morfolojik ve moleküler özellikler, uygun biyobelirteçler ve raporlama ölçütleri önemlidir.',
    topics: [
      topic('nefropatoloji', 'Nefropatoloji (tümör dışı böbrek hastalıkları)', 'Glomerüler, tübüler, interstisyel ve vasküler lezyonlar.', '\\b(glomerul\\w*|nefrit\\w*|nefropati\\w*|podosit\\w*|tubulointerstisyel\\w*)\\b', [583]),
      topic('bobrek-tumorleri', 'Böbrek tümörleri', 'Şeffaf hücreli, papiller, kromofob ve diğer renal tümörler; onkositom.', '\\b(renal hucreli\\w*|renal onkositom\\w*|bobrek tumor\\w*|bobrek karsinom\\w*|bobregin\\s+\\w* tumor\\w*)\\b', [1363,1343,1325,1319,1308,1307,1303,581,500,853]),
      topic('mesane', 'Mesane ve üst üriner sistem', 'Ürotelyal tümörler, papiller lezyonlar ve farklı histolojik tipler.', '\\b(mesane\\w*|urotelyal\\w*|ust uriner\\w*|ureter\\w*|urothelial\\w*)\\b', [1382,1381,1368,1320,1312]),
      topic('prostat', 'Prostat', 'Prostat karsinomu, iyi huylu lezyonlar, derece ve raporlama.', '\\b(prostat\\w*|gleason\\w*|idc p|idcp)\\b', [529,1294,878,397]),
      topic('testis', 'Testis ve paratestiküler lezyonlar', 'Germ hücreli tümörler, seks kord-stromal lezyonlar ve paratestiküler tümörler.', '\\b(testis\\w*|paratestikuler\\w*|seminom\\w*|tunika vajinalis|nonseminom\\w*)\\b', [1362,1299,1218,546,12]),
    ],
  },
  {
    id: 'kemik-yumusak-doku', title: 'Kemik ve yumuşak doku patolojisi', subtitle: 'Kemik lezyonları, mezenkimal tümörler ve sarkomlar',
    card: { image: '/img/kemik-yumusak-doku.avif', color: '#E67E22' },
    introduction: 'Kemik ve yumuşak doku örneklerinde lezyonun yerleşimi, görüntüleme bulguları ve mikroskopik yapısı birlikte değerlendirilir. İyi huylu lezyonlardan sarkomlara kadar farklı oluşumlar vardır; gerektiğinde moleküler testler ayırıcı tanıyı destekler.',
    topics: [
      topic('kemik', 'Kemik ve kıkırdak lezyonları', 'Osteojenik, kondroid ve diğer kemik lezyonlarından seçilmiş blog yazıları.', '\\b(kemik\\w*|osteosarkom\\w*|kondrosarkom\\w*|chondrosarcoma|osteom\\w*|kordoma\\w*|chordoma)\\b', [1083,1076,1071,1067,1031,850,946], '\\b(kemik iligi|metastaz\\w*|periprostetik)\\b'),
      topic('yumusak-doku', 'Yumuşak doku tümörleri', 'Fibroblastik, adipositik ve farklı mezenkimal tümörlerden seçilmiş okumalar; WHO tablosu değildir.', '\\b(yumusak doku\\w*|sarkom\\w*|sarcoma\\w*|liposarcom\\w*|liposarkom\\w*|myxofibrosarcoma|miksofibrosarkom|fibromiksoid|fibromyxoid|dermatofibrosarkom\\w*|pecoma|tenosynovial giant cell tumour)\\b', [1347,1342,1373,1380,1317,1333,721,1246,513], '\\b(uter\\w*|intrakraniyal|karaciger\\w*|pankreas\\w*|meme\\w*|mesane\\w*|renal\\w*|kutan\\w*|sarkomatoid\\w*|ebv pozitif inflamatuvar follicular)\\b'),
      topic('damarsal', 'Damarsal ve diğer mezenkimal lezyonlar', 'Vasküler lezyonlar ve klinikopatolojik ayırıcı tanı üzerine okumalar.', '\\b(anjiyosarkom\\w*|angiosarcoma|hemangiom\\w*|hemanjiyom\\w*|hemangioendotelyom\\w*|limfanjiyomatoz\\w*)\\b', [1087,943,930], '\\b(karaciger\\w*|dalak\\w*)\\b'),
    ],
  },
  {
    id: 'frozen', title: 'Frozen (dondurulmuş kesit)', subtitle: 'Ameliyat sırasında hızlı patolojik inceleme',
    card: { image: '/img/frozen_section.avif', color: '#00A6D6' },
    introduction: 'Ameliyat sırasında belirli bir sorunun hızlı yanıtlanması gerektiğinde doku dondurularak incelenebilir. İnceleme, ameliyatın koşullarına ve örneğin niteliğine bağlıdır. Son değerlendirme çoğu zaman kalıcı parafin kesitleriyle tamamlanır.',
    topics: [topic('frozen-inceleme', 'Frozen inceleme, örnekleme ve sınırlılıklar', 'Ameliyat içi inceleme, örnekleme ve tanısal belirsizlikler.', '\\b(frozen|dondurulmus kesit)\\b', [1301,1275,1259,1119,796])],
    resources: [{ title: 'Patoloji sözlüğü', href: '/patoloji-sozlugu/' }],
  },
  {
    id: 'molekuler', title: 'Moleküler tetkikler', subtitle: 'Biyobelirteçler ve tanıya yardımcı laboratuvar incelemeleri',
    card: { image: '/img/molekuler-tetkik.avif', color: '#9B59B6' },
    introduction: 'Moleküler yöntemler ve immünohistokimya, doku ve hücrelerin özellikleri hakkında ek bilgi sağlayabilir. Her test farklı bir soruyu yanıtlar. Bulgular mikroskopi, klinik bilgiler ve testin sınırlılıklarıyla birlikte değerlendirilir.',
    topics: [
      topic('ihk', 'İmmünohistokimya ve biyobelirteçler', 'Protein boyamaları, boyanma paternleri, tanısal ve prediktif belirteçler.', '\\b(immunohistokimya\\w*|immunhistokimya\\w*|ihk|biyobelirtec\\w*|her2|pd l1|ki 67|muc4)\\b', [1255,994,952,600,878,1196]),
      topic('molekuler-yontemler', 'FISH, ISH ve moleküler tanı', 'Gen yeniden düzenlenmeleri, amplifikasyonlar ve hedefli moleküler incelemeler.', '\\b(fish|ish|molekuler tani\\w*|genetik test\\w*|molekuler test\\w*|metilasyon\\w*|fuzyon\\w*)\\b', [1254,1090,1242,1218]),
    ],
    resources: [{ title: 'NGS paneli ve kapsamı', href: '/ngs/' }],
  },
  {
    id: 'ngs', title: 'NGS (Yeni Nesil Dizileme)', subtitle: 'Tümör dokusunun genetik özelliklerinin araştırılması',
    card: { image: '/img/ngs.avif', color: '#9B59B6' },
    introduction: 'Yeni nesil dizileme, bir örnekte çok sayıda gen bölgesini birlikte incelemeye olanak tanır. Uygun vakalarda tanıyı destekleyebilir veya tedaviye ilişkin biyobelirteç bilgisi sağlayabilir. Sonuçlar kullanılan panel, örnek kalitesi ve klinik bağlamla sınırlıdır; her varyant tedavi hedefi değildir.',
    topics: [
      topic('ngs-inceleme', 'NGS uygulamaları ve örnek yeterliliği', 'DNA ve RNA dizilemesi, örnek seçimi ve test kalitesi.', '\\b(ngs|dizileme\\w*|sekanslama\\w*|genomik\\w*)\\b', [1088,1247,1249]),
      topic('varyant-yorum', 'Varyantlar, füzyonlar ve moleküler raporlama', 'Moleküler bulguların kanıt düzeyi, yorum ve raporlama.', '\\b(escat|tmb|msi|hrd|varyant yorum\\w*|molekuler rapor\\w*)\\b', [1279,1284,1051,1011,1162]),
    ],
    resources: [{ title: 'SDÜ DNA/RNA NGS paneli ve kapsamı', href: '/ngs/' }],
  },
  {
    id: 'metastaz', title: 'Metastatik tümörler', subtitle: 'Farklı organlardaki tümör odaklarının kökeninin değerlendirilmesi',
    card: { image: '/img/metastatik-tumor.avif', color: '#34495E' },
    introduction: 'Bir tümör başka bir organda saptandığında, örneğin ilk tümörle ilişkisi araştırılabilir. Doku yapısı, önceki raporlar ve yardımcı testler birlikte yorumlanır. Bir örnekte tümör hücresi görülmesi tek başına tüm hastalığın yaygınlığı hakkında yeterli bilgi vermez.',
    topics: [
      topic('koken', 'Primer ve metastaz ayrımı', 'Organ kökeni, çoklu tümörler ve immünfenotipin birlikte yorumu.', '\\b(metastaz\\w*|metastatik\\w*)\\b', [1303,1299,1292,1160,994,1199,1249], '\\b(metastazsiz|metastaz risk\\w*|metastaz yapmayan)\\b'),
    ],
  },
  {
    id: 'konsultasyon', title: 'Patoloji konsültasyonu', subtitle: 'Preparatların ve önceki patoloji bulgularının yeniden değerlendirilmesi',
    card: { image: '/img/konsultasyon.avif', color: '#34495E' },
    introduction: 'Konsültasyonda mevcut patoloji preparatları, bloklar ve ilgili tıbbi bilgiler yeniden gözden geçirilir. Mevcut preparat ve parafin blokların birlikte incelenmesi gerekebilir. Bazı durumlarda ek kesitler, boyamalar veya başka disiplinlerin görüşü gerekebilir. Amaç belirsizliği azaltmak ve bulguları bütün olarak değerlendirmektir.',
    topics: [
      topic('ayirici-tani', 'Ayırıcı tanı ve görüş farklılıkları', 'Tanısal güçlük, uyumsuzluk ve konsültasyon üzerine seçilmiş yazılar.', '\\b(konsultasyon\\w*|ikinci gorus|tanisal uyumsuzluk\\w*|merkezi patoloji degerlendirmesi)\\b', [524,1018]),
    ],
    resources: [{ title: 'Patoloji Tanı Tuzakları', href: '/tani-tuzaklari/' }, { title: 'Patoloji sonucu ve sekreterlik bilgisi', href: '/biyopsi-sonucu/' }],
  },
  {
    id: 'deneysel', title: 'Deneysel patoloji', subtitle: 'Deneysel araştırmalarda doku değişikliklerinin incelenmesi',
    card: { image: '/img/deneysel-patoloji.avif', color: '#16A085' },
    introduction: 'Deneysel patoloji, araştırma örneklerinde hücre ve doku değişikliklerinin mikroskopik olarak değerlendirilmesini kapsar. İnsan hastalıklarının tanısına yönelik rutin patoloji raporlarından ayrı bir araştırma alanıdır. Örnekleme, yöntem ve araştırma tasarımının sınırları sonuçları etkiler.',
    topics: [
      topic('arastirma', 'Deneysel çalışmalar ve doku değerlendirmesi', 'Araştırma modelleri, histolojik değerlendirme ve örneklemeye ilişkin seçilmiş okumalar.', '\\b(deneysel patoloji|deney hayvan\\w*|hayvan model\\w*|organoid\\w*|in vitro|in vivo)\\b'),
    ],
    resources: [{ title: 'Akademik yayınlar', href: '/yayinlar/' }, { title: 'Üniversite ve araştırma projeleri', href: '/universite/' }],
  },
  {
    id: 'santral-sinir-sistemi', title: 'Santral sinir sistemi patolojisi', subtitle: 'Beyin, omurilik ve ilişkili doku örnekleri',
    introduction: 'Beyin, omurilik ve ilişkili dokulardan alınan örneklerin patolojik incelemesini kapsar. Tümörlerin değerlendirilmesinde mikroskopik özelliklere ek olarak, uygun durumlarda moleküler bulgular da önem taşır.',
    topics: [
      topic('gliom', 'Gliomlar ve glionöronal tümörler', 'Gliomlarda histolojik ve moleküler tanı ile glionöronal tümörler.', '\\b(gliom\\w*|glioblastom\\w*|astrositom\\w*|oligodendro\\w*|glionoronal\\w*|dgon[c]?)\\b', [1315,1260,868,789,409]),
      topic('meningiom', 'Meningiomlar ve sinir sistemi çevresi lezyonları', 'Meningiomlarda ayırıcı tanı ve moleküler risk.', '\\b(meningiom\\w*|schwannom\\w*)\\b', [1114,1112,893,390]),
      topic('diger-sss', 'Diğer santral sinir sistemi tümörleri', 'Ependimom, medulloblastom ve diğer SSS tümörlerine ilişkin okumalar.', '\\b(ependimom\\w*|medulloblastom\\w*|santral sinir sistemi\\w*|intrakraniyal\\w*)\\b', [1280,1337,630,505]),
    ],
  },
];
export function guideUrl(id: string): string {
  return GUIDE_ROOT + id + '/';
}
export function findGuideSection(pathname: string): GuideSection | undefined {
  const path = pathname.replace(/\/+$/, '') + '/';
  return GUIDE_SECTIONS.find(section => guideUrl(section.id) === path);
}
