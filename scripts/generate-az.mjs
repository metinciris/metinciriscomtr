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
<a lang="${az?'tr':'az'}" href="${pair[Number(!az)]}">${az?'Türkçe':'Azərbaycanca'} ↗</a></header>
<main><small>${az?'PATOLOGİYA  /  AZƏRBAYCAN DİLİ':'PATOLOJİ  /  TÜRKÇE'}</small>
<h1>${title}</h1><p>${description}</p>${body}
<nav>${path!==home?'<a href="'+home+'">'+(az?'Ana səhifə':'Ana sayfa')+'</a>':''}
${pair!==pairs[2]?'<a href="/az/biopsiya-neticesi/">Biopsiya nəticəsi →</a>':''}
${pair!==pairs[1]?'<a href="'+pairs[1][Number(az)]+'">'+(az?'Patologiya lüğəti':'Patoloji sözlüğü')+' →</a>':''}</nav></main>
<footer>${az?'Bu məlumat ümumi xarakter daşıyır. Fərdi nəticəni müalicə həkimi klinik məlumatlarla birlikdə qiymətləndirir.':'Genel bilgilendirme amaçlıdır. Kişisel sonuçlar klinik bilgilerle birlikte ilgili hekim tarafından değerlendirilir.'}
<p>${az?'Mənbələr':'Kaynaklar'} · <a href="https://www.cancer.gov/about-cancer/diagnosis-staging/diagnosis/pathology-reports-fact-sheet">NCI – Pathology Reports</a> · <a href="https://www.cancer.gov/publications/dictionaries/cancer-terms">NCI Dictionary</a></p>
<a href="/gizlilik-politikasi/" lang="tr">Gizlilik Politikası (TR)</a></footer></body></html>`);
  }
  page(pairs[0],true,'Patologiya bələdçisi','Biopsiya cavabında tanış olmayan sözlər çox ola bilər. Bu bələdçi tibbi terminlərin mənasını və patoloji rəyin bölmələrini Azərbaycan dilində izah edir.', `
  <section><h2><a href="/az/biopsiya-neticesi/">Biopsiya nəticəsi necə oxunur?</a></h2>Bir neçə nümunənin cavabı eyni sənəddədirsə, hansı diaqnozun hansı nümunəyə aid olduğunu necə anlamaq olar?</section>
  <section><h2><a href="/az/patologiya-lugeti/">Patologiya lüğəti</a></h2>Atipiya, displaziya, invaziya və digər anlayışlar. Türkiyədə verilmiş rəydəki terminlər üçün türkcə qarşılıqlar da mövcuddur.</section>
  <h2>Tez-tez verilən suallar</h2>
  <details><summary>Biopsiya həmişə xərçəng şübhəsi ilə aparılır?</summary>Biopsiya iltihabın və başqa toxuma dəyişikliklərinin səbəbini araşdırmaq üçün də aparılır.</details>
  <details><summary>Əlavə boyama nə üçün lazım olur?</summary>Oxşar görünən hüceyrələri bir-birindən ayırmağa və onların mənşəyini müəyyənləşdirməyə kömək edə bilər.</details>
  <p>Prof. Dr. İbrahim Metin Çirişin <a href="/baktigim-biyopsiler/">orqanlar üzrə yazıları</a> və <a href="/blog/">bloqu</a> türk dilindədir.</p>`);
  for (const az of [true,false]) page(pairs[2],az,az?'Biopsiya nəticəsi necə oxunur?':'Patoloji raporu nasıl okunur?',
    az?'Patoloji rəydə nümunənin adı, mikroskopik təsvir və diaqnoz bir-birini tamamlayır. Müsbət və mənfi ifadələrinin mənası araşdırılan əlamətdən asılıdır.':'Patoloji raporunda örnek adı, mikroskobik tarif ve tanı birbirini tamamlar. Pozitif ve negatif ifadelerinin anlamı incelenen bulguya bağlıdır.',
    (az?azGuide:trGuide).map(([q,a])=>`<section><h2>${q}</h2><p>${a}</p></section>`).join(''));
  page(pairs[1],true,'Patologiya lüğəti','Biopsiya cavabında işlənən '+terms.length+' tibbi termin və onların türkcə qarşılıqları. Sözün rəydə olması həmin əlamətin aşkar edildiyini göstərmir.',`
    <label for="term">Azərbaycan və ya türk dilində axtarış</label>
    <input id="term" type="search" autocomplete="off" placeholder="Məsələn, atipiya və ya atipi">
    <div aria-live="polite" id="count"></div>
    ${[...terms].sort((a,b)=>a[1].localeCompare(b[1],'az')).map(([tr,az,definition])=>`<article><h2>${az}</h2><small>Türkcə · <span lang="tr">${tr}</span></small><p>${definition}</p></article>`).join('')}
    <script>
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
