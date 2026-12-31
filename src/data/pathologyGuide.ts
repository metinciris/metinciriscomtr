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
  other?: true; // General reading areas, not personal expertise.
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
      topic('tukuruk', 'Tükürük bezi ve lenf nodu sitolojisi', 'Milan sistemi, lenf nodu örneklemesi ve hücre bloğu.', '\\b(milan|tukuruk bezi sitoloji\\w*|lenf nodu sitoloji\\w*)\\b', [968,521,1174]),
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
      topic('ihk', 'İmmünohistokimya ve biyobelirteçler', 'Protein boyamaları, boyanma paternleri, tanısal ve prediktif belirteçler.', '\\b(immunohistokimya\\w*|immunhistokimya\\w*|ihk|biyobelirtec\\w*|her2|pd l1|ki 67|muc4)\\b|^(?:pax\\s*8|pan\\s*ck|pansitokeratin|amacr|cd\\s*30|sox\\s*10|cdx\\s*2|satb\\s*2|sinaptofizin|synaptophysin|gfap|s\\s*100)\\b', [1255,994,952,600,878,1196]),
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
    card: { image: '/img/santral-sinir-sistemi.avif', color: '#5D6D7E' },
    introduction: 'Beyin, omurilik ve ilişkili dokulardan alınan örneklerin patolojik incelemesini kapsar. Tümörlerin değerlendirilmesinde mikroskopik özelliklere ek olarak, uygun durumlarda moleküler bulgular da önem taşır.',
    topics: [
      topic('gliom', 'Gliomlar ve glionöronal tümörler', 'Gliomlarda histolojik ve moleküler tanı ile glionöronal tümörler.', '\\b(gliom\\w*|glioblastom\\w*|astrositom\\w*|oligodendro\\w*|glionoronal\\w*|dgon[c]?)\\b', [1315,1260,868,789,409]),
      topic('meningiom', 'Meningiomlar ve sinir sistemi çevresi lezyonları', 'Meningiomlarda ayırıcı tanı ve moleküler risk.', '\\b(meningiom\\w*|schwannom\\w*)\\b', [1114,1112,893,390]),
      topic('diger-sss', 'Diğer santral sinir sistemi tümörleri', 'Ependimom, medulloblastom ve diğer SSS tümörlerine ilişkin okumalar.', '\\b(ependimom\\w*|medulloblastom\\w*|santral sinir sistemi\\w*|intrakraniyal\\w*)\\b', [1280,1337,630,505]),
    ],
  },
  {
    id: 'meme', title: 'Meme patolojisi', subtitle: 'Meme biyopsileri, tümörler ve biyobelirteçler', other: true,
    introduction: 'Meme örnekleri tümör dışı değişiklikler, iyi huylu lezyonlar ve karsinomlar açısından değerlendirilir. Biyopsi ve ameliyat örneklerindeki morfoloji, yardımcı boyamalar ve klinik bulgularla birlikte yorumlanır.',
    topics: [
      topic('benign-ve-fibroepitelyal', 'İyi huylu ve fibroepitelyal lezyonlar', 'Fibroadenom, fillodes tümör, hamartom ve diğer fibroepitelyal lezyonlar.', String.raw`\b(fibroadenom\w*|fillodes\w*|phyllodes\w*|meme hamartom\w*|meme myofibroblastom\w*)\b`, [373,422,568,587,402]),
      topic('karsinomlar', 'Meme karsinomları ve histolojik tipler', 'İnvaziv ve in situ karsinomlar, histolojik tipler ve ayırıcı tanı.', String.raw`\b(meme\w*)\b.*\b(karsinom\w*|kanser\w*|invazi\w*|neoplaz\w*)\b|\b(karsinom\w*|kanser\w*)\b.*\bmeme\w*\b|\b(duktal karsinom|lobuler karsinom)\b`, [1416,1330,1107,510,489,1020], String.raw`\bmeme disi\b`),
      topic('raporlama-ve-belirtecler', 'Raporlama, biyobelirteçler ve tedavi yanıtı', 'Meme biyopsisi, hormon reseptörleri, HER2, Ki-67 ve tedavi sonrası değerlendirme.', String.raw`\b(meme\w*|yokohama)\b`, [1293,1271,1255,1213,591,481,473,429,413,408,1231], String.raw`\bmeme disi\b`),
    ],
  },
  {
    id: 'jinekopatoloji', title: 'Jinekopatoloji', subtitle: 'Uterus, serviks, over, tüpler, vulva ve vajina', other: true,
    introduction: 'Kadın genital sistemine ait biyopsi ve ameliyat örneklerinin patolojik değerlendirmesini kapsar. Tümör dışı hastalıklar ve neoplaziler, doku yapısı ve gerektiğinde moleküler özellikleriyle incelenir.',
    topics: [
      topic('endometrium-uterus', 'Endometrium ve uterus', 'Endometrial hiperplazi, endometrial karsinom, leiomyom ve uterin mezenkimal tümörler.', String.raw`\b(endometrium\w*|endometriyal\w*|endometrial\w*|uterin\w*|uterus\w*|rahim\w*|leiomyom\w*)\b`, [1401,401,1354,1350,1237,1217,1202,1172,931,922], String.raw`\b(dermal|kutan\w*|mide\w*|ozofag\w*|over\w*|ovary\w*)\b`),
      topic('serviks-vulva-vajina', 'Serviks, vulva ve vajina', 'HPV ile ilişkili ve HPV bağımsız lezyonlar, skuamöz ve glandüler tümörler.', String.raw`\b(serviks\w*|servikal\w*|vulva\w*|vulvar\w*|vajina\w*|vajinal\w*)\b`, [1321,1277,1238,1110], String.raw`\b(tunika vajinalis|paratestikuler\w*|servikal lenf nodu|servikal omur\w*)\b`),
      topic('over-tuba', 'Over ve tuba uterina', 'Seröz, müsinöz ve germ hücreli tümörler, borderline lezyonlar ve diğer over tümörleri.', String.raw`\b(over(?:in|de|den|e|i|ler|lerde|leri|inin)?|ovary\w*|ovarian\w*|tubo ovary\w*|salpingo\w*|tuba uterina)\b`, [1361,1264,1275,1119,1011]),
      topic('trofoblastik', 'Gestasyonel trofoblastik hastalıklar', 'Mol hidatiform, gestasyonel trofoblastik neoplaziler ve plasental lezyonlar.', String.raw`\b(trofoblast\w*|gestasyonel\w*|koryokarsinom\w*|mol hidatiform\w*|plasenta\w*)\b`, [1192,613], String.raw`\b(testis\w*|paratestikuler\w*)\b`),
    ],
  },
  {
    id: 'gastrointestinal', title: 'Gastrointestinal sistem patolojisi', subtitle: 'Özofagus, mide, bağırsak ve appendiks', other: true,
    introduction: 'Sindirim kanalının mukozal biyopsileri ve rezeksiyonları, enflamatuvar hastalıklar, polipler ve tümörler açısından incelenir. Örnekleme, lezyonun derinliği ve yardımcı incelemeler farklı klinik sorulara yanıt verir.',
    topics: [
      topic('ozofagus-mide', 'Özofagus ve mide', 'Barrett özofagusu, gastrit, displaziler ve mide tümörleri.', String.raw`\b(ozofag\w*|barrett\w*|mide\w*|gastrit\w*|gastrik\w*|gastroblastom\w*|gastric\w*)\b`, [935,1037,725,690,1015], String.raw`\b(gist|gastrointestinal stromal\w*)\b`),
      topic('kolon-rektum', 'Kolon ve rektum', 'Adenomlar, serrated lezyonlar, kolorektal karsinomlar ve patolojik evreleme.', String.raw`\b(kolon\w*|kolorektal\w*|rektum\w*|rektal\w*|kolit\w*|serrated\w*)\b`, [1387,1367,1366,1338,1327,1236,1235,1224,1191,1108,1017,997,991,808,620,488,420], String.raw`\b(gist|gastrointestinal stromal\w*)\b`),
      topic('ince-bagirsak-appendiks', 'İnce bağırsak ve appendiks', 'İnce bağırsak hastalıkları, appendiks lezyonları ve neoplazileri.', String.raw`\b(ince bagirsak\w*|duodenum\w*|duodenal\w*|jejun\w*|ileum\w*|ileal\w*|appendiks\w*|apendiks\w*|appendiceal\w*|apandisit\w*)\b`, [1403,1206,559], String.raw`\b(gist|gastrointestinal stromal\w*)\b`),
      topic('gist', 'Gastrointestinal stromal tümörler', 'Morfoloji, immünohistokimya ve moleküler özellikleriyle GIST.', String.raw`\b(gist|gastrointestinal stromal\w*)\b`, [627,566]),
    ],
  },
  {
    id: 'torasik', title: 'Toraks patolojisi', subtitle: 'Akciğer, plevra ve mediasten', other: true,
    introduction: 'Akciğer, plevra ve mediasten örnekleri, tümör dışı hastalıklar ve neoplaziler açısından değerlendirilir. Doku örneğinin niteliği, histolojik özellikler ve moleküler belirteçler tanıyı destekleyebilir.',
    topics: [
      topic('akciger', 'Akciğer tümörleri ve tümör dışı hastalıklar', 'Akciğer biyopsisi, adenokarsinom, skuamöz hücreli ve nöroendokrin tümörler ile inflamatuvar hastalıklar.', String.raw`\b(akciger\w*|pulmoner\w*|pulmonary\w*|pnomoni\w*|amfizem\w*|emfizem\w*)\b`, [1377,1357,1276,1265,1249,1247,1197,1111,1058,1054,1035,618,614,524,509,1199,1232]),
      topic('plevra-mediasten', 'Plevra, mediasten ve timus', 'Plevral lezyonlar, mezotelyoma ve mediastinal tümörler.', String.raw`\b(plevra\w*|pleural\w*|mezotelyom\w*|mesotheliom\w*|mediasten\w*|mediastin\w*|timus\w*|timom\w*|thymom\w*)\b`, [575,858], String.raw`\b(tunika vajinalis|paratestikuler\w*|periton\w*|peritoneal\w*)\b`),
    ],
  },
  {
    id: 'dermatopatoloji', title: 'Dermatopatoloji', subtitle: 'Deri ve deri eklerinin hastalıkları', other: true,
    introduction: 'Deri biyopsileri enflamatuvar hastalıklar, melanositik lezyonlar ve epitel ya da deri eki kökenli tümörler için incelenir. Lezyonun klinik görünümü, yerleşimi ve histolojik yapısı birlikte önem taşır.',
    topics: [
      topic('melanositik', 'Melanositik lezyonlar', 'Nevüs, Spitz tümörü, melanom ve melanositik ayırıcı tanı.', String.raw`\b(melanosit\w*|melanom\w*|spitz\w*|nevus\w*|nevu[sç]\w*)\b`, [1376,527,13,1200,925], String.raw`\b(meningeal\w*|sinir kilifi|mukoza\w*|mukozal\w*)\b`),
      topic('epitelyal-adneksiyal', 'Epitelyal ve adneksiyal tümörler', 'Bazal hücreli ve skuamöz hücreli karsinom, deri eki tümörleri.', String.raw`\b(kutanoz\w*|adneksiyal\w*|deri(?:nin|si|sinde|sinden|de|den)?|bazal hucreli karsinom)\b`, [1364,1375,1349,1187,502,471], String.raw`\b(prostat\w*|over\w*|uter\w*|tunika vajinalis)\b`),
      topic('inflamatuvar', 'Enflamatuvar ve diğer deri lezyonları', 'Dermatit, vasküler, lenfoid ve histiyositik lezyonlar ile deri biyopsisinde ayırıcı tanı.', String.raw`\b(dermatit\w*|dermatopatoloji\w*|psoria\w*|dermal\w*|lenfomatoid papulozis)\b`, [1331,423,561,676]),
    ],
  },
  {
    id: 'hematopatoloji', title: 'Hematopatoloji', subtitle: 'Lenfoid ve hematopoetik dokularla ilgili seçilmiş yazılar', other: true,
    introduction: 'Lenfoid ve hematopoetik dokuların patolojik değerlendirmesinde hücre morfolojisi, immünfenotip ve uygun moleküler bulgular birlikte yorumlanır. Bu bölüm blogdaki seçilmiş güncel konuları içerir.',
    topics: [
      topic('lenfoid', 'Lenfoid lezyonlar ve lenfomalar', 'Lenf nodu, lenfoid doku ve lenfoma ayırıcı tanısı.', String.raw`\b(lenfom\w*|lymphom\w*|burkitt\w*|lenfoid malign\w*|hodgkin\w*)\b`, [1290,1171,1109,998,561,508]),
      topic('kemik-iligi', 'Kemik iliği ve miyeloid neoplaziler', 'Kemik iliği biyopsisi, lösemiler ve miyeloid hastalıklarda patolojik değerlendirme.', String.raw`\b(kemik iligi\w*|losemi\w*|myeloid\w*|miyeloid\w*|aml|cmml|myelodisplastik\w*)\b`, [1274,660]),
    ],
  },
  {
    id: 'kardiyovaskuler', title: 'Kardiyovasküler patoloji', subtitle: 'Kalp ve damar hastalıkları', other: true,
    introduction: 'Kalp ve damar dokularında enflamasyon, iskemik hasar ve yapısal değişiklikler değerlendirilebilir. Histolojik bulgular klinik ve görüntüleme bilgileriyle birlikte ele alınır.',
    topics: [
      topic('kalp', 'Kalp hastalıkları', 'Miyokard, kapaklar ve kalp biyopsilerinin patolojik değerlendirmesi.', String.raw`\b(kalp\w*|kardiyomiyopati\w*|miyokard\w*|endokard\w*|perikard\w*|cardiac\w*)\b`, [812]),
      topic('damar', 'Damar hastalıkları', 'Vaskülitler, ateroskleroz ve diğer damar hastalıkları.', String.raw`\b(vaskulit\w*|arterit\w*|ateroskleroz\w*|aortit\w*|temporal arter\w*)\b`, [1359]),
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
