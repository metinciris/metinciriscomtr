interface SlideQuestion {
  gallery: string;
  field?: string;
  alt: string;
  question: string;
  answer: string;
}

// Teaching cases belong to the student gallery (patolojipratik), not the personal archive.
export const HOME_SLIDE_QUESTIONS: readonly SlideQuestion[] = [
  {
    "gallery": "035",
    "alt": "Karaciğer kesitinde, küçük büyütmede pembe-mor nodülleri çevreleyen bantlar.",
    "question": "Nodülleri çevreleyen fibröz bantlar karaciğerin mimarisini nasıl değiştirmiş?",
    "answer": "Birbirine bağlanan fibröz septalar karaciğerin normal lobüler düzenini bozmuş ve hepatositleri rejeneratif nodüller hâlinde çevrelemiştir. Bu mimari sirozla uyumludur.",
    "field": "slide_files/12/1_2.jpeg"
  },
  {
    "gallery": "025",
    "alt": "Meme kesitinde stromanın çevrelediği açık renkli yarıklar.",
    "question": "Stroma büyürken meme kanallarının biçimi nasıl değişmiş?",
    "answer": "Stroma kanalları sıkıştırıp yarık biçimine sokmuştur. Fibroadenomda bu görünüm intrakanaliküler paterni gösterir.",
    "field": "slide_files/12/4_2.jpeg"
  },
  {
    "gallery": "028",
    "alt": "Yüzey epiteli ile çevrili polipoid nazal mukoza kesiti.",
    "question": "Yüzeyin altındaki gevşek, soluk stromayı hangi değişiklik açıklayabilir?",
    "answer": "Stromal ödem, inflamatuvar nazal polipte yüzey altı dokuyu genişletir. İnvert papillomda beklenen esas bulgu ise stromaya doğru uzanan kalın epitel şeritleridir."
  },
  {
    "gallery": "029",
    "alt": "Appendiks duvarı ve lümenini gösteren küçük büyütme görüntüsü.",
    "question": "Lümendeki iltihap dışında, akut apandisit lehine duvarın neresine bakılır?",
    "answer": "Muskularis propriadaki nötrofiller akut apandisiti destekler. Yalnız lümen içindeki nötrofiller, duvar tutulumunu göstermez."
  },
  {
    "gallery": "044",
    "alt": "Papiller yapıların bulunduğu tiroid kesitinin genel görünümü.",
    "question": "Tiroidde papiller mimari tek başına yeterli değilse çekirdeklerde ne aranır?",
    "answer": "Papiller tiroid karsinomu için nükleer büyüme ve örtüşme, kromatin berraklaşması, oluk ve intranükleer sitoplazmik psödoinklüzyonlar birlikte değerlendirilir."
  },
  {
    "gallery": "020",
    "alt": "Akciğer parankiminin küçük büyütme görüntüsü.",
    "question": "Pnömonide hava boşluklarının dolması histolojik olarak ne anlama gelir?",
    "answer": "Alveol lümenlerinde iltihabi eksüda birikir. Bakteriyel akut pnömonide nötrofiller öne çıkar; dağılım örüntüsü küçük büyütmede değerlendirilir."
  },
  {
    "gallery": "037",
    "alt": "Testis tümörünün küçük büyütme görüntüsü.",
    "question": "Seminomda tümör hücreleri ile lenfositleri hangi düşük büyütme örüntüsü bir araya getirir?",
    "answer": "Büyük tümör hücreleri adalar oluşturur; bunları ayıran fibröz septalarda lenfositler görülebilir. Morfoloji immünfenotiple birlikte değerlendirilir."
  },
  {
    "gallery": "017",
    "alt": "Parotis lezyonunda kistik ve solid alanların genel görünümü.",
    "question": "Kistik bir parotis lezyonunda onkositik epitel ile lenfoid stroma birlikteliği neyi düşündürür?",
    "answer": "Warthin tümöründe papiller kıvrımlar çift katlı onkositik epitelle döşenir; altta lenfoid stroma bulunur."
  },
  {
    "gallery": "005",
    "alt": "Kolon mukozasındaki polipoid kesitin genel görünümü.",
    "question": "Tübüler adenomda günlük uygulamada neoplaziyi bezlerin biçimi mi, epiteli mi gösterir?",
    "answer": "Her ikisi değerlendirilir, ancak displaziyi uzamış, koyu ve yalancı çok katlı çekirdekler gibi epitel bulguları gösterir. Tübüler adenomun baskın mimarisi tübülerdir."
  },
  {
    "gallery": "054",
    "alt": "Böbrek tümörünün küçük büyütme görüntüsü.",
    "question": "Şeffaf hücrelerin yanı sıra damarsal örüntüde ne tanısal ipucu verir?",
    "answer": "Şeffaf hücreli renal hücreli karsinomda adaları ayıran ince, dallanan damar ağı tipik bir ipucudur. Şeffaf sitoplazma tek başına tümör tipini belirlemez."
  },
  {
    "gallery": "061",
    "alt": "Epidermis ve yüzeyel dermisi gösteren deri kesiti.",
    "question": "Psoriasiform kalınlaşmada rete uzantılarının düzeni nasıl değerlendirilir?",
    "answer": "Psoriasiste düzenli uzamış rete uzantıları, suprapapiller incelme ve parakeratoz birlikte görülebilir. Tek başına epidermis kalınlığı tanısal değildir."
  },
  {
    "gallery": "042",
    "alt": "Uterustan alınmış düz kas kitlesinin küçük büyütme görüntüsü.",
    "question": "Birbirini kesen demetler hangi farklılaşmayı düşündürür?",
    "answer": "Birbirini kesen iğsi hücre demetleri düz kas farklılaşmasını düşündürür. Leiomyom ile malign düz kas tümörü ayrımında atipi, mitoz ve tümör hücresi nekrozu ayrıca değerlendirilir."
  },
  {
    "gallery": "008",
    "alt": "Mide mukozası ve yüzey foveolalarının genel görünümü.",
    "question": "Helicobacter pylori en çok bezlerin derininde mi, yüzeyde mi aranır?",
    "answer": "Organizmalar genellikle yüzey mukusunda ve foveolar yüzeyde aranır. Aktif inflamasyon ipucu olabilir, ancak organizmanın görülmesinin yerini tutmaz."
  },
  {
    "gallery": "013",
    "alt": "Meningeal tümör kesitinin genel görünümü.",
    "question": "Bir meningiomda girdap ile psammom cisimciği nasıl ilişkilidir?",
    "answer": "Tümör hücreleri konsantrik girdaplar yapabilir. Bazı girdapların merkezinde lamelli kalsifikasyon gelişir; bunlar psammom cisimcikleridir."
  },
  {
    "gallery": "039",
    "alt": "Prostatta bez ve stroma içeren nodüler kesit.",
    "question": "Benign prostat hiperplazisinde yalnız bezler mi çoğalır?",
    "answer": "Hayır. Hem glandüler hem fibromüsküler stromal bileşen nodüler biçimde artabilir. Bazal tabaka korunur, ancak her kesitte eşit belirgin olmayabilir."
  },
  {
    "gallery": "056",
    "alt": "Deri kistinin duvarını ve içeriğini gösteren kesit.",
    "question": "Epidermoid kisti tanırken kist duvarında ve lümende ne aranır?",
    "answer": "Duvar granüler tabaka içeren çok katlı yassı epiteldir. Lümeni tabakalı keratin doldurur."
  },
  {
    "gallery": "033",
    "alt": "Karaciğer dokusunun küçük büyütme görüntüsü.",
    "question": "Hepatositteki büyük yağ vakuolü çekirdeği nasıl etkiler?",
    "answer": "Makroveziküler yağlanmada büyük bir vakuol çekirdeği hücrenin kenarına itebilir. Parafin preparatta lipid uzaklaştığı için vakuol boş görünür."
  },
  {
    "gallery": "024",
    "alt": "Over tümörünün küçük büyütme görüntüsü.",
    "question": "Disgerminomda tümör adaları arasındaki septalarda hangi hücreler eşlik edebilir?",
    "answer": "Fibröz septalarda lenfositler sık eşlik eder. Büyük, açık sitoplazmalı neoplastik hücreler ile küçük lenfositleri ayırmak önemlidir."
  },
  {
    "gallery": "018",
    "alt": "Safra kesesi duvarının küçük büyütme görüntüsü.",
    "question": "Safra kesesinde musküler duvarın içinde epitel görmek her zaman invazyon mudur?",
    "answer": "Hayır. Rokitansky–Aschoff sinüsleri benign mukoza invajinasyonlarıdır ve kas tabakası içine uzanabilir. İnvazyon kuşkusunda düzensiz infiltrasyon ve stromal yanıt ayrıca değerlendirilir."
  },
  {
    "gallery": "050",
    "alt": "Kemik lezyonunun küçük büyütme görüntüsü.",
    "question": "Kemiğin dev hücreli tümöründe hangi hücre bileşeni neoplastiktir?",
    "answer": "Neoplastik bileşen mononükleer stromal hücrelerdir. Çok çekirdekli osteoklast benzeri dev hücreler eşlik eder; tek başına dev hücre görmek tanı koydurmaz."
  },
  {
    "gallery": "023",
    "alt": "Meme tümörünün küçük büyütme görüntüsü.",
    "question": "Meme karsinomunda invazyonu tartışırken bezlerin çevresi neden incelenir?",
    "answer": "Normalde duktus ve lobülleri miyoeptelyal tabaka çevreler. Stromaya düzensiz infiltrasyon ve uygun bağlamda miyoeptelyal tabakanın kaybı invazyonu destekler."
  },
  {
    "gallery": "019",
    "alt": "Böbrekte parankim ve tübüllerin genel görünümü.",
    "question": "Kronik piyelonefritte böbrek tübüllerinin tiroid folikülüne benzemesi nasıl oluşur?",
    "answer": "Atrofik ve genişlemiş tübüller eozinofilik silendirlerle dolar. Bu görünüme tübüler tiroidizasyon denir; bulgu tek başına özgül değildir."
  },
  {
    "gallery": "051",
    "alt": "Deri tümöründe bazaloid hücre adalarının genel görünümü.",
    "question": "Bazal hücreli karsinomda tümör adasının kenarına hangi iki bulgu için bakılır?",
    "answer": "Periferik palizatlanma ve tümör adası ile stroma arasında retraksiyon yarıkları destekleyici bulgulardır. İkisi de her odakta belirgin olmayabilir."
  },
  {
    "gallery": "012",
    "alt": "Overde kistik lezyon duvarının genel görünümü.",
    "question": "Overdeki kistik bir lezyonda deri ve deri eklerini görmek hangi olasılığı destekler?",
    "answer": "Matür kistik teratomu destekler. Tanı, ektopik matür dokuların tanınmasına dayanır; immatür bileşen kuşkusunda yeterli örnekleme gerekir."
  },
  {
    "gallery": "026",
    "alt": "Akciğer kesitinde değişik genişlikte hava boşlukları.",
    "question": "Amfizem ile yalnız alveollerin geniş görünmesini ne ayırır?",
    "answer": "Amfizemde distal hava boşluklarının genişlemesine alveol duvarlarının yıkımı eşlik eder. Yalnız geniş hava boşluğu görmek duvar kaybını göstermez."
  },
  {
    "gallery": "075",
    "alt": "Tükürük bezi tümöründe heterojen görünümlü kesit.",
    "question": "Pleomorfik adenomun çeşitliliği yalnızca hücre biçimine mi bağlıdır?",
    "answer": "Hayır. Epitel ve miyoeptelyal bileşen, miksoid veya kondromiksoid matriksle farklı oranlarda birleşir; aynı tümör içinde çeşitli mimariler oluşur."
  },
  {
    "gallery": "040",
    "alt": "Prostatta küçük bezler içeren kesitin genel görünümü.",
    "question": "Prostat adenokarsinomunda yalnız küçük bez görülmesi neden yeterli değildir?",
    "answer": "Küçük benign bezler de olabilir. Daha büyük bezler arasına infiltratif sokulma, hücresel özellikler ve gerektiğinde bazal hücre boyaları birlikte değerlendirilir."
  },
  {
    "gallery": "028",
    "alt": "Yüzey epiteli ve stroması görülen nazal mukoza kesiti.",
    "question": "Aynı nazal polipte yalnız eozinofil görmek tanı için yeterli mi?",
    "answer": "Hayır. Eozinofiller inflamatuvar polipe eşlik edebilir; dağılım değişkendir. Polipoid mimari, ödemli stroma ve yüzey epitelinin değerlendirilmesi daha geniş bir bağlam sağlar."
  },
  {
    "gallery": "035",
    "alt": "Fibröz bantlarla bölünmüş karaciğer kesiti.",
    "question": "Aynı kesitte nodül görmek neden tek başına siroz demek değildir?",
    "answer": "Sirozu tanımlayan, rejeneratif nodüllere eşlik eden yaygın fibröz septalar ve normal mimarinin yeniden düzenlenmesidir. Nodülerlik tek başına fibrozisi göstermez.",
    "field": "slide_files/12/1_2.jpeg"
  },
  {
    "gallery": "057",
    "alt": "Mesane lezyonunda lümene uzanan yapılar.",
    "question": "Ürotelyal lezyonda gerçek bir papillanın merkezinde ne bulunur?",
    "answer": "Fibrovasküler bir eksen bulunur ve üzeri ürotelyumla örtülür. Papiller mimari invazyonu tek başına göstermez; tümör tabanı ayrıca değerlendirilir."
  },
  {
    "gallery": "001",
    "alt": "Lenf nodunun küçük büyütmede mimarisi.",
    "question": "Reaktif folikülde germinal merkez ile manto arasındaki ilişki nasıldır?",
    "answer": "Germinal merkezi genellikle bir manto çevreler. Reaktif merkezlerde kutuplaşma ve apoptotik artıkları fagosite eden makrofajlar görülebilir."
  },
  {
    "gallery": "047",
    "alt": "Yumuşak doku lezyonunda açık görünümlü lobüller.",
    "question": "Bir lipomda yağ hücrelerini değerlendirirken septalar neden önemlidir?",
    "answer": "Lipom matür adipositlerden oluşur ve genellikle ince septalar içerir. Kalın septalarda atipik stromal hücreler görülmesi farklı bir tanısal değerlendirme gerektirir."
  },
  {
    "gallery": "045",
    "alt": "Farklı boyutta foliküller içeren tiroid kesiti.",
    "question": "Kolloidle dolu farklı büyüklükteki foliküller hangi mimariyi düşündürür?",
    "answer": "Benign nodüler değişiklikte küçük ve büyük foliküller bir arada bulunabilir. Tek başına folikül boyutu değil, genel mimari ve nükleer bulgular önemlidir."
  },
  {
    "gallery": "055",
    "alt": "Kolon lezyonunda düzensiz glandüler alanlar.",
    "question": "Kolon adenokarsinomunda lümendeki kirli nekroz neye karşılık gelir?",
    "answer": "Bez lümenlerinde nekrotik hücre artıkları ve iltihabi hücrelerden oluşan materyaldir. Destekleyici bir ipucudur; invazyon değerlendirmesinin yerini tutmaz."
  },
  {
    "gallery": "049",
    "alt": "Tendon kılıfı ilişkili nodüler lezyonun genel görünümü.",
    "question": "Tenosinovyal dev hücreli tümörde dev hücrelere başka hangi bileşenler eşlik edebilir?",
    "answer": "Mononükleer hücreler, köpüksü makrofajlar ve hemosiderin birikimi görülebilir. Dev hücrelerin sayısı değişebilir."
  },
  {
    "gallery": "016",
    "alt": "MSS tümörünün küçük büyütme görüntüsü.",
    "question": "Ependimomdaki perivasküler psödorozetin merkezinde ne yer alır?",
    "answer": "Merkezde bir damar bulunur. Tümör hücrelerinin uzantıları damara yönelir ve damar çevresinde çekirdekten fakir bir alan bırakır."
  },
  {
    "gallery": "022",
    "alt": "Meme kesitinde değişik boyutlu kistik ve fibröz alanlar.",
    "question": "Fibrokistik değişiklikte kist ve fibrozis nasıl aynı kesitte buluşabilir?",
    "answer": "Duktal-lobüler yapılar kistik genişleyebilir; çevrede fibrozis bulunabilir. Kist duvarında apokrin metaplazi eşlik edebilir."
  },
  {
    "gallery": "085",
    "alt": "Lenf nodunda nodüler inflamasyon alanlarının genel görünümü.",
    "question": "Nekrozlu granülom görülmesi etkeni tek başına belirler mi?",
    "answer": "Hayır. Nekrozlu granülomatöz lenfadenit enfeksiyonu düşündürebilir; tüberküloz dâhil olasılıklar klinik bağlam, özel boyalar ve mikrobiyolojiyle değerlendirilir."
  },
  {
    "gallery": "036",
    "alt": "Karaciğer tümörünün küçük büyütme görüntüsü.",
    "question": "Hepatosellüler bir lezyonda trabeküllerin kalınlığı neden incelenir?",
    "answer": "Kalın ve düzensiz hücre kordonları hepatosellüler karsinomu destekleyebilir. Mimari, retikülin ağı ve örnekleme ile birlikte yorumlanır."
  },
  {
    "gallery": "059",
    "alt": "Epidermis ile yüzeyel dermis bileşkesini gösteren deri kesiti.",
    "question": "Liken planusta inflamasyon derinin hangi sınırında yoğunlaşır?",
    "answer": "Lenfoid infiltrasyon dermoepidermal bileşke boyunca bant oluşturabilir. Bazal hücre hasarı, bu arayüz paterninin diğer ipucudur."
  },
  {
    "gallery": "058",
    "alt": "Böbrek tümörünün küçük büyütme görüntüsü.",
    "question": "Kromofob renal hücreli karsinomda yalnız açık sitoplazmaya bakmak neden yanıltır?",
    "answer": "Belirgin hücre sınırları, perinükleer halolar ve düzensiz, buruşuk çekirdekler de değerlendirilir. Açık sitoplazma şeffaf hücreli tümörlere özgü değildir."
  },
  {
    "gallery": "063",
    "alt": "Arter duvarının küçük büyütme görüntüsü.",
    "question": "Dev hücreli arteritte yalnız dev hücre aranırsa ne gözden kaçabilir?",
    "answer": "Dev hücreler her kesitte bulunmaz. Damar duvarındaki inflamasyon, elastik lamina hasarı ve intimal kalınlaşma birlikte önem taşır."
  },
  {
    "gallery": "032",
    "alt": "Endometrium bezleri ve stroma içeren kesit.",
    "question": "Endometrial hiperplaziyi değerlendirirken bez-stroma oranı neden önemlidir?",
    "answer": "Bezlerin stromaya göre artışı mimari kalabalıklaşmayı gösterir. Atipik hiperplazi konusunda glandüler sitoloji ve çevre endometriumla fark da değerlendirilir."
  },
  {
    "gallery": "021",
    "alt": "Akciğer tümörünün küçük büyütme görüntüsü.",
    "question": "Akciğerde glandüler farklılaşmayı hangi mimari ve içerik destekler?",
    "answer": "Bez veya asiner yapılar ile tümör hücrelerinde ya da bez lümeninde müsin glandüler farklılaşmayı destekler. Solid alanlarda ek inceleme gerekebilir."
  },
  {
    "gallery": "030",
    "alt": "Damar içi materyal içeren doku kesiti.",
    "question": "Bir trombüs organize olurken damar içindeki materyal nasıl değişir?",
    "answer": "Zamanla fibroblastlar ve yeni damarlar trombüs içine ilerleyebilir. Yeni kanalcıklar gelişirse rekanalizasyon görülebilir."
  },
  {
    "gallery": "043",
    "alt": "Serviksten alınan polipoid doku kesiti.",
    "question": "Bir endoservikal polipte yüzey ve stroma hangi yapılardan oluşabilir?",
    "answer": "Müsinöz endoservikal epitel ve bezler, damardan zengin fibroinflamatuvar stroma üzerinde yer alabilir. Bezler kistik genişleyebilir."
  },
  {
    "gallery": "027",
    "alt": "Akciğer tümörünün küçük büyütme görüntüsü.",
    "question": "İyi diferansiye skuamöz tümörde hücrelerin olgunlaşmasını hangi iki bulgu gösterir?",
    "answer": "Keratinizasyon ve hücreler arası köprüler skuamöz farklılaşmayı destekler. Keratin incileri bu farklılaşmanın bir örneğidir."
  },
  {
    "gallery": "004",
    "alt": "Mide tümörünün küçük büyütme görüntüsü.",
    "question": "Mide biyopsisinde atipik bez ile invaziv tümör ayrımında stromada ne aranır?",
    "answer": "Düzensiz infiltratif bezler ve desmoplastik stromal yanıt invazyonu destekler. Yüzeyel örneklerde tümörün en derin yayılımı değerlendirilemez."
  },
  {
    "gallery": "053",
    "alt": "Uvula lezyonunda çıkıntılı yüzey mimarisi.",
    "question": "Skuamöz papillomda yüzey çıkıntılarının merkezinde ne vardır?",
    "answer": "Fibrovasküler eksenleri çok katlı yassı epitel örter. Papiller görünüm tek başına displazi kanıtı değildir; epitel olgunlaşması ayrıca değerlendirilir."
  },
  {
    "gallery": "095",
    "alt": "Testis tümörünün küçük büyütme görüntüsü.",
    "question": "Seminom kuşkusunda OCT3/4 pozitifliği neden tek başına yeterli değildir?",
    "answer": "OCT3/4 hem seminomda hem embriyonal karsinomda pozitif olabilir. Morfoloji ve CD117 ya da CD30 gibi panel belirteçleri birlikte değerlendirilir."
  },
  {
    "gallery": "015",
    "alt": "MSS tümörü kesitinin küçük büyütme görüntüsü.",
    "question": "Bir glial tümörde nekroz kenarında hücrelerin dizilmesi nasıl adlandırılır?",
    "answer": "Nekroz çevresindeki tümör hücresi sıraları psödopalizatlanma olarak adlandırılır. Mikrovasküler proliferasyon da yüksek dereceli glial morfolojinin önemli bir bulgusudur."
  },
  {
    "gallery": "031",
    "alt": "Yumuşak dokuda inflamasyonlu alanların genel görünümü.",
    "question": "Yabancı cisim reaksiyonunda çok çekirdekli dev hücreler neyin çevresinde toplanabilir?",
    "answer": "Dev hücreler dikiş veya başka yabancı materyal çevresinde kümelenebilir. Uygun durumda polarizan ışık materyalin görünür hâle gelmesine yardımcı olur."
  }
];

const STUDENT_GALLERY = 'https://patolojipratik.github.io';
const FIRST_MONDAY = Date.UTC(2026, 11, 14);
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const istanbulCalendar = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Istanbul',
  calendar: 'gregory',
  numberingSystem: 'latn',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});

export function getHomeSlideWeek(now = new Date()): number {
  const parts = istanbulCalendar.formatToParts(now);
  const value = (type: 'year' | 'month' | 'day') =>
    Number(parts.find(part => part.type === type)?.value);
  // UTC arithmetic on Istanbul calendar dates avoids device timezone and DST effects.
  const localDate = Date.UTC(value('year'), value('month') - 1, value('day'));
  return Math.max(0, Math.floor((localDate - FIRST_MONDAY) / WEEK_MS)) % HOME_SLIDE_QUESTIONS.length;
}

export function getHomeSlideQuestion(week: number) {
  const card = HOME_SLIDE_QUESTIONS[week] ?? HOME_SLIDE_QUESTIONS[0];
  const folder = `gallery-${card.gallery}`;
  const slideUrl = `${STUDENT_GALLERY}/${folder}/`;
  const imageUrl = card.field
    ? `${slideUrl}${card.field}`
    : `${STUDENT_GALLERY}/galeri/thumbs/${folder}.jpg`;
  return { ...card, slideUrl, imageUrl };
}
