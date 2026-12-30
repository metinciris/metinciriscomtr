import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const pairs = [
  ['/', '/az/'],
  ['/patoloji-sozlugu/', '/az/patologiya-lugeti/'],
  ['/patoloji-raporunu-okuma/', '/az/biopsiya-neticesi/'],
];

const terms = [
  ["Adenokarsinom","Adenokarsinoma","Vəz hüceyrələrindən inkişaf edən və ya vəz quruluşu yaradan xərçəng növü."],
  ["Abse","Abses","İrinlə dolu məhdud ocaq."],
  ["Atipi / Atipik","Atipiya","Hüceyrələrin görünüşünün adi haldan fərqlənməsi. Səbəbi iltihab da ola bilər."],
  ["Benign","Xoşxassəli","Ətraf toxumalara dağıdıcı şəkildə yayılmayan və metastaz verməyən törəmə."],
  ["Biyopsi","Biopsiya","Müayinə üçün bədəndən hüceyrə və ya toxuma nümunəsinin götürülməsi."],
  ["Diferansiasyon","Diferensiasiya","Şiş hüceyrələrinin mənşə aldıqları normal hüceyrələrə nə dərəcədə bənzəməsi."],
  ["Displazi","Displaziya","Toxumada hüceyrələrin görünüşünün və düzülüşünün pozulması. Əhəmiyyəti orqandan və dərəcədən asılıdır."],
  ["Evre (Stage)","Mərhələ","Xəstəliyin bədəndə nə qədər yayıldığını göstərir."],
  ["Hiperplazi","Hiperplaziya","Hüceyrələrin sayının artması."],
  ["İn situ","İn situ","Dəyişmiş hüceyrələr yarandıqları qatda qalır, altdakı toxumaya keçmir."],
  ["İnflamasyon","İltihab","Orqanizmin zədələnməyə, infeksiyaya və ya başqa təsirə cavabı."],
  ["İnvazyon","İnvaziya","Şiş hüceyrələrinin ətraf toxumaya daxil olması."],
  ["Karsinom","Karsinoma","Dəri və orqanların səthini örtən və ya vəziləri əmələ gətirən epitel hüceyrələrindən yaranan xərçəng."],
  ["Kist","Kista","İçində maye və ya başqa maddə olan boşluq."],
  ["Lenfovasküler İnvazyon","Limfovaskulyar invaziya","Şiş hüceyrələrinin limfa və ya qan damarlarının içində görünməsi."],
  ["Lezyon","Lezyon","Toxumada dəyişiklik olan sahə. Bu söz təkbaşına diaqnoz bildirmir."],
  ["Malign","Bədxassəli","Ətraf toxumaya invaziya edə və başqa nahiyələrə yayıla bilən şiş."],
  ["Metaplazi","Metaplaziya","Bir növ yetkin hüceyrənin yerini başqa növ yetkin hüceyrənin tutması."],
  ["Metastaz","Metastaz","Xərçəng hüceyrələrinin ilkin ocaqdan başqa nahiyəyə yayılaraq yeni ocaq yaratması."],
  ["Mitoz","Mitoz","Hüceyrənin bölünməsi zamanı mikroskopda müşahidə olunan proses."],
  ["Nekroz","Nekroz","Hüceyrələrin və ya toxumanın ölməsi."],
  ["Neoplazi","Neoplaziya","Hüceyrələrin anormal çoxalması nəticəsində yaranan proses. Xoşxassəli və ya bədxassəli ola bilər."],
  ["Nükleer Derece (Grade)","Nüvə dərəcəsi","Şiş hüceyrələrinin nüvələrinin görünüşünə əsaslanan qiymətləndirmə."],
  ["Perinöral İnvazyon","Perinevral invaziya","Şiş hüceyrələrinin sinirin daxilində və ya ətrafında yayılması."],
  ["Polip","Polip","Selikli qişanın səthindən boşluğa doğru çıxan törəmə."],
  ["Prognoz","Proqnoz","Xəstəliyin gələcək gedişi barədə tibbi qiymətləndirmə."],
  ["Reaktif","Reaktiv dəyişiklik","Hüceyrələrin qıcıqlanmaya, zədəyə və ya iltihaba cavab olaraq dəyişməsi."],
  ["Rezeksiyon","Rezeksiya","Orqanın bir hissəsinin və ya bütününün əməliyyatla çıxarılması."],
  ["Sitoloji","Sitologiya","Ayrı-ayrı hüceyrələrin və hüceyrə qruplarının müayinəsi."],
  ["Adenom","Adenoma","Vəz mənşəli və ya vəz quruluşlu xoşxassəli şiş."],
  ["Tümör","Şiş","Xoşxassəli və ya bədxassəli ola bilən toxuma törəməsi."],
  ["Cerrahi sınır","Cərrahi sərhəd","Əməliyyatla çıxarılan toxumanın kəsik kənarı. Burada şişin olub-olmaması qiymətləndirilə bilər."],
  ["Histolojik derece (Grade)","Histoloji dərəcə","Şişin mikroskopik xüsusiyyətlərinə əsaslanan qiymətləndirmə. Meyarlar şişin növünə görə dəyişir."],
  ["Lenf nodu","Limfa düyünü","Limfa mayesini süzən və immun sistemində iştirak edən kiçik orqan."],
  ["Sentinel lenf nodu","Gözətçi limfa düyünü","Şiş nahiyəsindən limfa mayesini ilk qəbul edən düyünlərdən biri."],
  ["TNM","TNM","T ilkin şişi, N regional limfa düyünlərini, M isə uzaq metastazı təsvir edir."],
  ["Pozitif","Müsbət","Axtarılan əlamətin müəyyən edildiyini bildirir. Mənası testdən asılıdır."],
  ["Negatif","Mənfi","Axtarılan əlamətin həmin müayinədə aşkar edilmədiyini bildirir."],
  ["İmmünohistokimya (İHK)","İmmunohistokimya","Toxumada müəyyən zülalları anticisimlərlə görünən edən boyama üsulu."],
  ["Ki-67","Ki-67","Çoxalma dövründə olan hüceyrələrin payını qiymətləndirməyə kömək edən göstərici."],
  ["HER2","HER2","Hüceyrə böyüməsində iştirak edən zülal. Bəzi şişlərdə zülalın miqdarı və ya genin nüsxə sayı araşdırılır."],
  ["Östrojen reseptörü (ER)","Estrogen reseptoru (ER)","Estrogen hormonunu bağlayan zülal. Bəzi süd vəzi şişlərində müalicə seçiminə kömək edir."],
  ["Progesteron reseptörü (PR)","Progesteron reseptoru (PR)","Progesteron hormonunu bağlayan zülal. Süd vəzi şişlərində ER ilə birlikdə qiymətləndirilə bilər."],
  ["PD-L1","PD-L1","İmmun cavabın tənzimlənməsində iştirak edən zülal. Qiymətləndirmə üsulu şişə və testə görə dəyişir."],
  ["Moleküler patoloji / NGS","Molekulyar patologiya və NGS","DNT və ya RNT səviyyəsində dəyişikliklər araşdırılır. NGS bir çox gen sahəsini eyni vaxtda oxumağa imkan verir."],
  ["İn situ hibridizasyon (FISH / ISH)","İn situ hibridləşmə (ISH, FISH)","Hüceyrə daxilində müəyyən DNT və ya RNT ardıcıllıqlarını göstərən üsul. FISH flüoresan işarələrdən istifadə edir."],
  ["Mutasyon / Varyant","Genetik variant","Genetik ardıcıllıqda fərq. Hər variant xəstəlik törətmir və şişdə tapılan hər dəyişiklik irsi olmur."],
  ["MMR / MSI","MMR və MSI","MMR DNT-dəki uyğunsuzluqları düzəldən sistemdir. MSI qısa təkrarlanan DNT sahələrində qeyri-sabitlikdir."],
  ["Makroskopi","Makroskopiya","Nümunənin gözlə görünən ölçüsünün, rənginin və quruluşunun təsviri."],
  ["Mikroskopi","Mikroskopiya","Toxuma və hüceyrələrin mikroskop altında müayinəsi."],
  ["Parafin blok","Parafin bloku","Nazik kəsiklər hazırlamaq üçün parafinə yerləşdirilmiş toxuma nümunəsi."],
  ["Preparat (Lam)","Mikroskopik preparat","Şüşə üzərində mikroskopla baxış üçün hazırlanmış hüceyrə və ya toxuma nümunəsi."],
  ["Frozen (Dondurulmuş kesit)","Dondurulmuş kəsik","Əməliyyat zamanı sürətli qiymətləndirmə üçün dondurulan toxumadan hazırlanan kəsik. Yekun rəy sonradan dəqiqləşə bilər."],
  ["Yetersiz materyal","Qeyri-kafi material","Nümunənin miqdarı və ya keyfiyyəti verilən suala cavab verməyə imkan vermir."],
  ["Ayırıcı tanı","Diferensial diaqnoz","Oxşar əlamətləri olan mümkün xəstəliklərin bir-birindən fərqləndirilməsi."],
  ["Fibrozis","Fibroz","Toxumada lifli birləşdirici toxumanın artması."],
  ["Granülom","Qranuloma","Müəyyən immun hüceyrələrinin toplandığı iltihab ocağı. Müxtəlif səbəblərdən yarana bilər."],
  ["Artık tümör (Rezidü)","Qalıq şiş","Müalicədən və ya müdaxilədən sonra qalan şiş toxuması."],
  ["Tedavi yanıtı","Müalicəyə cavab","Müalicədən sonra şişdə baş verən dəyişikliklərin qiymətləndirilməsi."],
  ["Duktal / Lobüler","Duktal və lobulyar","Süd vəzinin axacaqları və paycıqları ilə bağlı terminlər. Şişlərin histoloji növlərini də ifadə edə bilər."],
];

const style = `
*{box-sizing:border-box}body{margin:0;background:#f3f7f6;color:#153546;font:17px/1.65 system-ui,sans-serif}
header,main,footer{width:min(92%,880px);margin:auto}header,nav{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:18px 0}
header{border-bottom:1px solid #cadee0}a{color:#086759;text-underline-offset:4px}
h1,h2{line-height:1.18;text-wrap:balance}h1{font: bold clamp(34px,6vw,58px)/1.1 Georgia,serif;margin:12px 0 24px}
h2{font-size:1.26rem}main{padding-top:36px}small,label{color:#17675f;font-weight:650}
section,article{background:white;padding:20px 24px;border-radius:15px;margin:14px 0;border:1px solid #dce8e7}
section h2,article h2{margin:0 0 6px}p:last-child{margin-bottom:0}
nav a{flex:1 1 240px;background:#104753;color:white;padding:16px 20px;border-radius:12px;text-decoration:none;font-weight:bold}
nav a:hover{background:#066456}input{display:block;width:100%;padding:14px;border:1px solid #427879;border-radius:9px;font:inherit;margin:8px 0}
footer{border-top:1px solid #cadee0;padding:24px 0 46px;margin-top:36px;font-size:15px}summary{cursor:pointer;font-weight:650}details{padding:12px 0}
body{background:#faf8f3;color:#15383b;font-family:system-ui,sans-serif}
header,main,footer{width:min(91%,1010px)}
header{padding:24px 0;border:0}header a{text-decoration:none;color:#10444a}header a:last-child{border:1px solid #bbd0c9;border-radius:32px;padding:5px 14px;font-size:14px}
main{padding-top:4px}.hero{position:relative;isolation:isolate;overflow:hidden;background:linear-gradient(115deg,#093c46,#10575a 75%,#106c69);color:#fff;border-radius:26px;padding:clamp(24px,5vw,52px)}
.hero small{color:#a5e5d5;letter-spacing:.12em;font-size:12px}.hero p{color:#e3f4ef;max-width:65%;margin:0}
.hero svg{position:absolute;z-index:-1;right:-3%;width:37%;top:50%;transform:translateY(-50%)}
h1{max-width:70%;font-weight:400;margin:17px 0}.cards,.list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin:24px 0 36px}
.cards section,.list article{margin:0;box-shadow:0 6px 24px #12394307}
.cards section{position:relative;padding:29px;background:#e1f2eb;border:0}.cards section+section{background:#f7e9d7}
.cards a{color:#133e43;text-decoration:none}.cards a:after{content:'';position:absolute;inset:0}
.cards h2{font: bold 26px/1.25 Georgia,serif;margin-bottom:14px}.cards section:before{content:'01   /   BİOPSİYA';white-space:pre;display:block;letter-spacing:.1em;color:#0c695d;font-size:12px;font-weight:700;margin-bottom:28px}
.cards section+section:before{content:'02   /   LÜĞƏT';color:#92541f}
.cards section:hover{box-shadow:0 0 0 2px #3c897f}
details{border-top:1px solid #cbdad4;padding:18px 0}summary{color:#14534f}
.search{margin:24px 0 12px}input{background:white;border-color:#88b5aa;padding:16px}
button{font:inherit;font-size:15px;border:1px solid #b9d6cd;background:#edf6f2;color:#164943;border-radius:22px;padding:6px 14px;margin:3px;cursor:pointer}
button:hover,button:focus{background:#144c50;color:white}
#count{margin:14px 0;color:#376861}
.list h2{font: bold 24px Georgia,serif;color:#15534b}
.guide{counter-reset:item}.guide section{counter-increment:item;padding:28px;border-left:5px solid #81b8a9}
.guide h2:before{content:counter(item,decimal-leading-zero) '  /  ';color:#96602d}
footer{font-size:14px;color:#47625d}
@media(max-width:700px){.cards,.list{grid-template-columns:1fr;gap:12px}.hero svg{width:155px;top:15px;right:-48px;opacity:.5}.hero p,h1{max-width:100%}header{gap:6px;font-size:14px}header a:last-child{font-size:13px;padding:4px 9px}.hero small{font-size:10px}.cards section,.guide section{padding:21px}.cards section:before{margin-bottom:13px}}
`;

const azGuide = [
 ['Nümunə haradan götürülüb?', 'İlk məlumat orqanın adı və nümunənin götürüldüyü nahiyədir. Eyni müayinədə mədənin müxtəlif hissələrindən toxuma götürülübsə, A və B işarələri ayrı nümunələrə aid ola bilər. Hər nümunənin cavabı öz başlığı ilə birlikdə oxunur.'],
 ['Təsvir və diaqnoz nə ilə fərqlənir?', 'Makroskopiya bölməsində toxumanın ölçüsü və görünüşü, mikroskopiya bölməsində hüceyrə və toxuma quruluşu təsvir olunur. Patoloqun bu müşahidələrdən çıxardığı nəticə diaqnoz bölməsində yer alır. Şərhdə əlavə müayinənin səbəbi göstərilə bilər.'],
 ['“Müsbət” xərçəng deməkdirmi?', 'Bu sözün mənası hansı əlamətin araşdırılmasından asılıdır. Məsələn, mədə biopsiyasında Helicobacter pylori üçün müsbət nəticə bakteriyanın aşkar edildiyini bildirir. İmmunohistokimyada isə müsbət nəticə hüceyrələrdə müəyyən zülalın aşkarlandığını göstərə bilər.'],
 ['“Bədxassəli şiş aşkarlanmadı” nə deməkdir?', 'Müayinə olunan nümunədə bədxassəli şiş görünməyib. “Material qeyri-kafidir” ifadəsi isə nümunənin etibarlı nəticə üçün yetərli olmadığını bildirir. Bu iki ifadənin mənası fərqlidir.'],
 ['Dərəcə və mərhələ necə fərqlənir?', 'Dərəcə şişin mikroskopik xüsusiyyətlərini, mərhələ isə bədəndə yayılma dərəcəsini təsvir edir. Kiçik biopsiya ilə xəstəliyin mərhələsini tam müəyyən etmək həmişə mümkün olmur.'],
];
const trGuide = [
 ['Örnek nereden alınmış?', 'Organ adı ve örneğin alındığı bölge ilk ipucudur. Midenin farklı bölgelerinden biyopsi alınmışsa A ve B harfleri ayrı örnekleri gösterebilir. Her sonuç kendi örnek başlığıyla birlikte okunur.'],
 ['Tarif ile tanı arasındaki fark nedir?', 'Makroskopide dokunun boyutu ve görünümü, mikroskopide hücre ve doku yapısı tarif edilir. Patoloğun bu gözlemlerden çıkardığı sonuç tanı bölümünde yer alır. Yorum bölümünde ek incelemenin gerekçesi bulunabilir.'],
 ['Pozitif kanser anlamına mı gelir?', 'Anlamı, hangi bulgunun araştırıldığına bağlıdır. Örneğin mide biyopsisinde Helicobacter pylori pozitifliği bakterinin saptandığını bildirir. İmmünohistokimyada ise pozitiflik hücrelerde belirli bir proteinin gösterildiği anlamına gelebilir.'],
 ['“Malignite izlenmedi” ne anlama gelir?', 'İncelenen örnekte kötü huylu tümör görülmemiştir. “Materyal yetersiz” ifadesi ise örneğin güvenilir değerlendirmeye elvermediğini belirtir. Bu iki ifade farklı anlam taşır.'],
 ['Derece ile evre nasıl ayrılır?', 'Derece tümörün mikroskobik özelliklerini, evre ise vücuttaki yaygınlığını anlatır. Küçük bir biyopsiyle hastalığın evresini tam olarak belirlemek her zaman mümkün olmaz.'],
];

export function generateAz(dir, origin) {
  function page(pair, az, title, description, body) {
    const path = pair[Number(az)];
    const home = az ? '/az/' : '/';
    const target = join(dir, path);
    mkdirSync(target, {recursive:true});
    writeFileSync(join(target,'index.html'), `<!doctype html>
<html lang="${az?'az-AZ':'tr-TR'}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} | Prof. Dr. İbrahim Metin Çiriş</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${origin}${path}">
<style>${style}</style></head><body>
<header><a href="${home}"><b>Prof. Dr. İbrahim Metin Çiriş</b></a>
<a lang="${az?'tr':'az'}" href="${pair[Number(!az)]}">${az?'Türkçe':'Azərbaycanca'}</a></header>
<main><div class="hero"><svg aria-hidden="true" viewBox="-180 -180 360 360" fill="none"><circle r="159" stroke="#8ccdb6" stroke-dasharray="2 7"/><circle r="137" stroke="#90d7c3" opacity=".45"/><defs><g id="petal"><path d="M0 0 Q-61 -55 0 -132 Q61 -55 0 0Z" fill="#8adcbe" fill-opacity=".1" stroke="#abe2c9"/><circle cy="-119" r="4" fill="#edc388"/><path d="M0 -35V-106" stroke="#ffe0ae" opacity=".5"/></g></defs><use href="#petal" transform="rotate(0)"/><use href="#petal" transform="rotate(30)"/><use href="#petal" transform="rotate(60)"/><use href="#petal" transform="rotate(90)"/><use href="#petal" transform="rotate(120)"/><use href="#petal" transform="rotate(150)"/><use href="#petal" transform="rotate(180)"/><use href="#petal" transform="rotate(210)"/><use href="#petal" transform="rotate(240)"/><use href="#petal" transform="rotate(270)"/><use href="#petal" transform="rotate(300)"/><use href="#petal" transform="rotate(330)"/><circle r="29" fill="#10575a" stroke="#edc388"/><circle r="17" fill="#edc388"/></svg><small>${az?'PATOLOGİYA  /  AZƏRBAYCAN DİLİ':'PATOLOJİ  /  TÜRKÇE'}</small>
<h1>${title}</h1><p>${description}</p></div>${body}
<nav>${path!==home?'<a href="'+home+'">'+(az?'Ana səhifə':'Ana sayfa')+'</a>':''}
${pair!==pairs[2]?'<a href="/az/biopsiya-neticesi/">Biopsiya nəticəsi →</a>':''}
${pair!==pairs[1]?'<a href="'+pairs[1][Number(az)]+'">'+(az?'Patologiya lüğəti':'Patoloji sözlüğü')+' →</a>':''}</nav></main>
<footer>${az?'Bu məlumat ümumi xarakter daşıyır. Fərdi nəticəni müalicə həkimi klinik məlumatlarla birlikdə qiymətləndirir.':'Genel bilgilendirme amaçlıdır. Kişisel sonuçlar klinik bilgilerle birlikte ilgili hekim tarafından değerlendirilir.'}
<p>${az?'Mənbələr':'Kaynaklar'} · <a href="https://www.cancer.gov/about-cancer/diagnosis-staging/diagnosis/pathology-reports-fact-sheet">NCI – Pathology Reports</a> · <a href="https://www.cancer.gov/publications/dictionaries/cancer-terms">NCI Dictionary</a></p>
<a href="/gizlilik-politikasi/" lang="tr">Gizlilik Politikası (TR)</a></footer></body></html>`);
  }
  page(pairs[0],true,'Patologiya bələdçisi','Biopsiya cavabında tanış olmayan sözlər çox ola bilər. Bu bələdçi tibbi terminlərin mənasını və patoloji rəyin bölmələrini Azərbaycan dilində izah edir.', `
  <div class="cards"><section><h2><a href="/az/biopsiya-neticesi/">Biopsiya nəticəsi necə oxunur?</a></h2>Bir neçə nümunənin cavabı eyni sənəddədirsə, hansı diaqnozun hansı nümunəyə aid olduğunu necə anlamaq olar?</section>
  <section><h2><a href="/az/patologiya-lugeti/">Patologiya lüğəti</a></h2>Atipiya, displaziya, invaziya və digər anlayışlar. Türkiyədə verilmiş rəydəki terminlər üçün türkcə qarşılıqlar da mövcuddur.</section></div>
  <h2>Tez-tez verilən suallar</h2>
  <details><summary>Biopsiya həmişə xərçəng şübhəsi ilə aparılır?</summary>Biopsiya iltihabın və başqa toxuma dəyişikliklərinin səbəbini araşdırmaq üçün də aparılır.</details>
  <details><summary>Əlavə boyama nə üçün lazım olur?</summary>Oxşar görünən hüceyrələri bir-birindən ayırmağa və onların mənşəyini müəyyənləşdirməyə kömək edə bilər.</details>
  <p>Prof. Dr. İbrahim Metin Çirişin <a href="/baktigim-biyopsiler/">orqanlar üzrə yazıları</a> və <a href="/blog/">bloqu</a> türk dilindədir.</p>`);
  for (const az of [true,false]) page(pairs[2],az,az?'Biopsiya nəticəsi necə oxunur?':'Patoloji raporu nasıl okunur?',
    az?'Patoloji rəydə nümunənin adı, mikroskopik təsvir və diaqnoz bir-birini tamamlayır. Müsbət və mənfi ifadələrinin mənası araşdırılan əlamətdən asılıdır.':'Patoloji raporunda örnek adı, mikroskobik tarif ve tanı birbirini tamamlar. Pozitif ve negatif ifadelerinin anlamı incelenen bulguya bağlıdır.',
    '<div class="guide">'+(az?azGuide:trGuide).map(([q,a])=>`<section><h2>${q}</h2><p>${a}</p></section>`).join('')+'</div>');
  page(pairs[1],true,'Patologiya lüğəti','Biopsiya cavabında işlənən '+terms.length+' tibbi termin və onların türkcə qarşılıqları. Sözün rəydə olması həmin əlamətin aşkar edildiyini göstərmir.',`
    <div class="search"><label for="term">Azərbaycan və ya türk dilində axtarış</label>
    <input id="term" type="search" autocomplete="off" placeholder="Məsələn, atipiya və ya atipi">
    <div id="quick">${['Atipiya','Biopsiya','Ki-67','HER2','Displaziya','Hamısı'].map(t=>'<button type="button">'+t+'</button>').join('')}</div></div>
    <div aria-live="polite" id="count">60 termin</div><div class="list">
    ${[...terms].sort((a,b)=>a[1].localeCompare(b[1],'az')).map(([tr,az,definition])=>`<article><h2>${az}</h2><small>Türkcə · <span lang="tr">${tr}</span></small><p>${definition}</p></article>`).join('')}
    </div><script>
    const field=document.querySelector('#term');
    document.querySelector('#quick').onclick=e=>{
      if(e.target.tagName!=='BUTTON')return;
      field.value=e.target.textContent==='Hamısı'?'':e.target.textContent;
      field.dispatchEvent(new Event('input'));
    };
    const fold=s=>s.toLocaleLowerCase('az').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replaceAll('ı','i').replaceAll('ə','e');
    document.querySelector('#term').oninput=e=>{
      const q=fold(e.target.value.trim());
      let n=0;
      for(const el of document.querySelectorAll('article')){
        el.hidden=!fold(el.textContent).includes(q);
        if(!el.hidden)n++;
      }
      document.querySelector('#count').textContent=n?n+' termin':'Uyğun termin tapılmadı.';
    };
    </script>`);
}
