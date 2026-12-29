import { useState } from 'react';
import './Universite.css';
import { PageContainer } from '../components/PageContainer';
import {
  BookOpen,
  GraduationCap,
  Utensils,
  FolderOpen,
  Calendar,
  Camera,
  Microscope,
} from 'lucide-react';

interface UniversiteProps {
  onNavigate?: (page: string) => void;
}

/** Üniversite ve SDÜ arşiv sayfalarına kısa bağlantılar */
const ARCHIVE_LINKS = [
  {
    title: 'SDÜ Tıp Fakültesi Patoloji Ders Notlarım',
    description: 'Tıp öğrencileri için patoloji ders slaytları ve özet notlar.',
    icon: BookOpen,
    page: 'donem-3',
    color: '#00A6D6',
  },
  {
    title: 'Ders Programı',
    description: 'SDÜ Tıp Fakültesi patoloji ders programı ve akademik takvim.',
    icon: Calendar,
    page: 'ders-programi',
    color: '#003E7E',
  },
  {
    title: 'Ayın Vakası',
    description: 'Her ay güncellenen ilginç patoloji vakası ve sanal mikroskopi incelemesi.',
    icon: Microscope,
    page: 'ayin-vakasi',
    color: '#C0265E',
  },
  {
    title: 'Öğrenci Yemek Listesi',
    description: 'SDÜ kampüs yemekhanesi günlük menüsü.',
    icon: Utensils,
    page: 'universite-yemek',
    color: '#16A085',
  },
  {
    title: 'Diş Personel Yemekhanesi',
    description: 'SDÜ Ağız ve Diş Sağlığı Hastanesi günlük menüsü.',
    icon: Utensils,
    page: 'ogrenci-yemek',
    color: '#117968',
  },
  {
    title: 'Hastane Yemek Listesi',
    description: 'SDÜ Araştırma Hastanesi günlük yemek menüsü.',
    icon: Utensils,
    page: 'hastane-yemek',
    color: '#E67E22',
  },
  {
    title: 'Sınav Analizi',
    description: 'Patoloji sınav sonuçları ve başarı analizleri.',
    icon: GraduationCap,
    page: 'sinav-analizi',
    color: '#8E44AD',
  },
  {
    title: 'Sanal Mikroskop',
    description: 'Sanal mikroskopi ve histopatoloji vaka arşivi.',
    icon: Microscope,
    page: 'galeri',
    color: '#2563eb',
  },
  {
    title: 'Diş Hekimliği Ders Notları',
    description: 'SDÜ Diş Hekimliği Fakültesi patoloji ders materyalleri.',
    icon: FolderOpen,
    page: null,
    externalUrl:
      'https://www.dropbox.com/scl/fo/ux2nae6xf2vc09m63jwwj/AOfBeT92mkwxHs0wt-VIZDQ/Di%C5%9F%20hekimli%C4%9Fi?dl=0&rlkey=4z1tpnwnam9pxt0vo2no8t8v6&subfolder_nav_tracking=1',
    color: '#DC143C',
  },
  {
    title: 'Eczacılık Ders Notları',
    description: 'SDÜ Eczacılık Fakültesi patoloji ders materyalleri.',
    icon: FolderOpen,
    page: null,
    externalUrl:
      'https://www.dropbox.com/scl/fo/ux2nae6xf2vc09m63jwwj/APcXz0YMCCY2ZVcsb62t80w/Eczac%C4%B1l%C4%B1k?dl=0&rlkey=4z1tpnwnam9pxt0vo2no8t8v6&subfolder_nav_tracking=1',
    color: '#3498DB',
  },
] as const;

function reminderTime(minutes: number) {
  const clock = (minutes + 1440) % 1440;
  const hours = String(Math.floor(clock / 60)).padStart(2, '0');
  const mins = String(clock % 60).padStart(2, '0');
  return (minutes < 0 ? 'önceki gün ' : '') + hours + ':' + mins;
}

function MeetingExample() {
  const [start, setStart] = useState('12:30');
  const [hours, minutes] = start.split(':').map(Number);
  const target = hours * 60 + minutes - 15;
  return (
    <div className="mc-clock">
      <label>Örnek toplantı saati
        <input type="time" value={start} onChange={event => setStart(event.target.value)} />
      </label>
      <output aria-live="polite">
        {start ? `Hatırlatma hedefi ${reminderTime(target)} · Son gönderim zamanı ${reminderTime(target + 5)}` : 'Saat seçildiğinde duyuru aralığı burada görünür.'}
      </output>
      <small>Bu örnek yalnızca hesaplama yapar. Mesaj göndermez.</small>
    </div>
  );
}

export function Universite({ onNavigate }: UniversiteProps) {
  return (
    <PageContainer>
      <div className="mc-work">
        <header>
          <span>Prof. Dr. İbrahim Metin Çiriş</span>
          <h1>Yapay Zekâ ve Patoloji Projelerim</h1>
          <p>Çalışma günümün büyük bölümünü mikroskop başında biyopsileri inceleyerek geçiriyorum. Günde yaklaşık <strong>500 preparat</strong> değerlendiriyorum. Tek bir hastanın biyopsisi için bazen çok sayıda preparatı bir arada incelemem gerekiyor.</p>
          <p>Bu yoğunlukta, bir raporu tamamlarken eksik kalan bir bilgiyi fark etmek ya da tarama sırasında kaybettiğim alana hızla dönebilmek benim için çok değerli. Burada anlattığım araçların çoğunu, gün içinde tekrar eden işleri azaltıp dikkatimi incelediğim dokuya verebilmek için geliştirdim.</p>
        </header>

        <section aria-labelledby="mikroskop-yazilimim">
          <h2 id="mikroskop-yazilimim">Mikroskop kameram için geliştirdiğim yazılım</h2>
          <p>Önceden fotoğraf çekmek, preparatı taramak ve görüntüleri incelemek için birden fazla ücretli program arasında geçiş yapıyordum. Her birinin izin verdiği kadar ayar yapabiliyordum. Şimdi Nikon DS-Fi3 kameramla bu işleri aynı ekranda yapıyorum. Benim günlük kullanımımda bu yöntem çok daha hızlı ve özellikle canlı görüntüyle çalışırken çok daha iyi sonuç alıyorum.</p>
          <p>En çok sevdiğim tarafı, bir özelliğin nasıl çalışacağına kendim karar verebilmek. Örneğin “Preparatı hareket ettirirken görüntü akıcı olsun, durduğumda ince ayrıntıları görebileyim” diye tarif edebiliyorum. Yapay zekâ desteğiyle yazılımı bu ihtiyaca göre değiştirmek ve sonucu kendi mikroskobumda denemek artık benim için çok daha kolay.</p>

          <article className="mc-live">
            <span>Canlı görüntüde Ki-67</span>
            <h3>Preparatı kaydırıyorum, durduğum yerde sayım başlıyor</h3>
            <p>Bir zamanlar benim için rüya gibi bir özellikti. Artık sayım için önce fotoğraf çekip ayrı bir programda açmam gerekmiyor. Şimdi 40× objektifle bakarken <kbd>K</kbd> tuşuyla sayımı açıyorum. Görüntü netleşip preparat durduğunda pozitif kabul edilen çekirdeklerin üzerinde kahverengi, negatiflerin üzerinde mavi noktalar beliriyor. İki grubun sayısını ve pozitiflik yüzdesini aynı anda görüyorum.</p>
            <p>Preparatı kaydırınca noktalar kayboluyor. Yeni alanda durduğumda sayım kendiliğinden yenileniyor. En çok hoşuma giden, yüzdeyi görür görmez hangi çekirdeklerin o hesaba katıldığını da inceleyebilmek. Tek tuşla hem işaretsiz fotoğrafı hem de noktaların ve sonucun bulunduğu kopyayı saklayabiliyorum.</p>
            <figure className="mc-photo mc-count">
              <a href="/mikrocam/400x_ki67.webp" target="_blank" rel="noopener noreferrer">
                <img src="/mikrocam/400x_ki67.webp" width="2048" height="1456" loading="lazy" alt="Kahverengi ve mavi noktalarla işaretlenmiş çekirdekler ve otomatik Ki-67 sayımı" />
              </a>
              <figcaption>Canlı Ki-67 sayımı (400×). Yazılım bu alanda 263 çekirdeğin 235’ini pozitif olarak işaretledi (%89,4). <a href="/mikrocam/400x_ki67.webp" target="_blank" rel="noopener noreferrer">Tam boyutta aç ↗</a></figcaption>
            </figure>
            <p>İncelediğim alanlarda gördüğüm oranlar kendi değerlendirmeme çok yakın çıkabiliyor. Bu benim kişisel gözlemim. Yazılım tümör dışı hücreleri de sayabildiğinden, ekrandaki oranı doğrudan tümörün Ki-67 indeksi olarak kullanmıyorum. Bu özellik tanısal kullanım için valide edilmedi.</p>
            <details>
              <summary>Sayımı nasıl kontrol ediyorum?</summary>
              <p>Yazılım görüntüdeki kahverengi ve mavi boyanmayı ayırıyor, çekirdekleri bulup sınıflandırıyor. Zayıf boyanan çekirdeklerde eşik ayarının işaretleri nasıl değiştirdiğini görebiliyorum. Bu işlem bilgisayarımda çalışıyor.</p>
              <p>Program lenfositleri, stromal hücreleri ve endotel hücrelerini tümör hücrelerinden ayıramıyor. Bu hücreler de sayıma girebildiği için ekrandaki yüzde yalnızca o alanda işaretlenen çekirdekleri temsil ediyor. Alan seçimini ve işaretleri kontrol etmek bu nedenle önemli.</p>
            </details>
          </article>

          <div className="mc-examples">
            <article>
              <span>Fotoğraf çekimi</span>
              <h3>Gözüm mikroskoptayken tek tuşla fotoğraf</h3>
              <p>Boşluk tuşuyla 2880 × 2048 piksel fotoğraf çekebiliyorum. Akıllı çekim açıkken yazılım, tuşa basmamdan hemen önceki ve sonraki kareler arasından en net olanı seçiyor. Özellikle elim hâlâ mikrovidadayken bu küçük ayrıntı çok işime yarıyor.</p>
              <details>
                <summary>Farklı derinlikleri tek karede görmek</summary>
                <p>Mikrovidayı çevirirken her karede dokunun başka bir düzlemi netleşiyor. Netlik birleştirme (EDF) özelliği bu karelerin net bölgelerini bir fotoğrafta topluyor. Üst üste binen yapılarda gölgelenme olabildiği için birleşen görüntüyü ayrıca kontrol ediyorum.</p>
              </details>
            </article>
            <article>
              <span>Işık ve filtreler</span>
              <h3>Aynı alanı düzeltme öncesi ve sonrası görmek</h3>
              <p>Her objektif için beyaz dengesini ayrı kaydedebiliyorum. Boş bir alanda <kbd>W</kbd> ile beyaz dengesini ölçüyor, <kbd>E</kbd> ile otomatik ve elle pozlama arasında geçiş yapıyorum.</p>
              <p>Aydınlatma farklarını ve optik lekeleri azaltan filtrelerin etkisini canlı görüntüde karşılaştırabiliyorum. Dilersem düzeltme uygulanmamış özgün fotoğrafı da saklıyorum.</p>
            </article>
            <article>
              <span>Yakınlaştırma ve netlik</span>
              <h3>Hareket sırasında akıcılık, durunca ayrıntı</h3>
              <p>Preparatı hareket ettirirken canlı önizleme 1440 × 1024 pikselde akıcı kalıyor. Durduğumda 2880 × 2048 piksele dönüyor. Fotoğrafı kaydetmeden önce merak ettiğim noktaya tıklayıp fare tekerleğiyle yakınlaşabiliyorum. Netlik göstergesi de ince ayar yaparken bana eşlik ediyor.</p>
            </article>
            <article>
              <span>Sanal kamera</span>
              <h3>Zoom ve Teams’de mikroskobum bir web kamerası</h3>
              <p><kbd>F8</kbd> ile sanal kamerayı açıp toplantıda kamera kaynağı olarak mikroskobu seçebiliyorum. Karşımdaki kişi, preparatı hareket ettirdiğim anda yeni alanı görebiliyor. Masaüstüm ve programın ayar panelleri bende kalıyor.</p>
              <p>Varsayılan olarak yalnızca mikroskop görüntüsü gidiyor. Bir ayrıntıyı anlatırken fare işaretçisini, ölçek çubuğunu, objektif bilgisini veya Ki-67 noktalarını da yayına ekleyebiliyorum.</p>
            </article>
          </div>
        </section>

        <section className="mc-camera">
          <figure className="mc-photo">
            <a href="/mikrocam/600x_tarama.webp" target="_blank" rel="noopener noreferrer">
              <img src="/mikrocam/600x_tarama.webp" width="400" height="400" loading="lazy" alt="Çapraz uzanan doku boyunca taranan alanların sınırları" />
            </a>
            <figcaption>İlk elle tarama denemem (600×). Komşu alanların sınırları hâlâ seçiliyor. <a href="/mikrocam/600x_tarama.webp" target="_blank" rel="noopener noreferrer">Tam boyutta aç ↗</a></figcaption>
          </figure>
          <div>
            <span>Canlı tarama · Deneysel özellik</span>
            <h2>Elle taramadan sanal preparata</h2>
            <p>Mikroskop tablasındaki preparatı elimle yavaşça kaydırıyorum. Ben dokunun bir ucundan diğerine ilerlerken yazılım, canlı görüntüdeki ortak ayrıntıları izleyerek her yeni alanı haritada yerine yerleştiriyor. Böylece taradığım doku, ben daha mikroskop başındayken ekranda tek bir görüntü hâlinde oluşuyor.</p>
            <p>Haritadan hangi bölgeleri taradığımı görebiliyor, eksik kalan yerlere geri dönebiliyorum. Tarama bittiğinde görüntüyü SVS veya JPEG olarak kaydedebiliyorum.</p>
            <details>
              <summary>Eşleşme kaybolduğunda ne oluyor?</summary>
              <p>Hızlı bir harekette görüntü bulanıklaşabiliyor. Son eşleşen alana doğru biraz geri dönüp ortak dokuyu yeniden yakaladığımda, önceki taramayı koruyarak devam edebiliyorum. Birleşim çizgilerinde atlanan veya iki kez görünen bir alan olup olmadığını ayrıca kontrol ediyorum.</p>
            </details>
            <p>Bu yazılımı kendi mikroskobum için geliştiriyorum. Kaynak kodunu paylaşmıyorum.</p>
            <p>Bu yazılımdan bağımsız olarak, eğitim amacıyla anonim sanal preparat arşivi oluşturmak isteyen meslektaşlarım için Patoloji Pratik Slayt Yayıncısı'nın kurulum rehberi herkese açık: <a href="https://github.com/patolojipratik/galeri/blob/main/docs/KENDI_SISTEMINI_KUR.md" target="_blank" rel="noopener noreferrer">Kendi sanal preparat arşivinizi kurun</a>.</p>
          </div>
          <figure className="mc-photo mc-panorama">
            <a href="/mikrocam/100x_tarama.webp" target="_blank" rel="noopener noreferrer">
              <img src="/mikrocam/100x_tarama.webp" width="2048" height="779" loading="lazy" alt="Geliştirilmiş taramada geniş bir alana yayılan doku ve 500 µm ölçek çubuğu" />
            </a>
            <figcaption>Geliştirme sonrası elle tarama (100×). Bu örnekte alanlar arasındaki geçişler daha az belirgin. <a href="/mikrocam/100x_tarama.webp" target="_blank" rel="noopener noreferrer">Tam boyutta aç ↗</a></figcaption>
          </figure>
        </section>

        <aside aria-labelledby="metins-checklist">
          <span>Yapılandırılmış raporlama · Kişisel çalışma tablom</span>
          <h2 id="metins-checklist">Metins Checklist</h2>
          <p>Bir bulguyu mikroskopta değerlendirmiş olsam bile raporu yazarken o ayrıntıyı atlayabilirim. Bu yüzden raporu tamamlarken iki soruya dönüyorum. Evreleme için gereken bilgileri kaydettim mi? Bu olguda rapora yazmam gereken her bulguya yer verdim mi?</p>
          <p>Metins Checklist adını verdiğim tabloda bu iki başlığı otomatik olarak takip ediyorum. Bulguları girdikçe eksik kalan alanları görebiliyor, raporu imzalamadan önce bu noktalara geri dönebiliyorum. Evrelemeyi ve raporun son hâlini kendim kontrol ediyorum.</p>
          <details>
            <summary>Boş bir hücre ile sıfır arasındaki fark neden önemli?</summary>
            <p>Örneğin lenf nodu sayısını kaydederken “metastaz saptanan lenf nodu sayısı” alanına sıfır yazmakla bu alanı boş bırakmak aynı anlama gelmez. İlkinde bir sonucu kaydetmiş olurum. İkincisinde ise sonucun neden yazılmadığını kontrol etmem gerekir.</p>
            <p>Benzer bir tablo kurarken her alan için önce hangi durumda o bilginin gerekli olduğu tanımlanabilir. Ardından yalnızca o koşul sağlandığında boş kalan hücreler vurgulanabilir. Böylece raporun son kontrolünde o olguya özgü kısa bir liste oluşur.</p>
          </details>
          <p>Çalışma tablom kişisel kullanıma özel. Burada yöntemi anlatıyorum. Sitede ayrıca <a href="/kolorektal-rapor/">kolorektal rezeksiyon</a> ve <a href="/prostat-igne-biyopsi/">prostat iğne biyopsisi</a> için geliştirdiğim raporlama araçları yer alıyor.</p>
        </aside>

        <h2>Otomasyonlarım nasıl çalışıyor?</h2>
        <p>Bir makalenin daha önce kaydedilip kaydedilmediğini kimlik numarasıyla kontrol edebiliyorum. Makalenin hangi tanısal soruya katkı sağladığını özetlerken ise yapay zekâdan destek alıyorum. Bu iki işi ayırmak, bir hata olduğunda nereden başlayacağımı da gösteriyor.</p>
        <div className="mc-examples">
          <article>
            <span>01 / Literatür</span>
            <h3>Patoloji Radarı</h3>
            <p>PubMed listelerinden ve Telegram’dan gelen yayınları bir araya getiriyorum. Başlık çevirisi değişse bile aynı PMID’yi taşıyan makaleyi bir kez işliyorum.</p>
            <details>
              <summary>Bir yayından blog yazısına</summary>
              <ol>
                <li>Önce PMID’yi arşivde arıyorum. Kimliği eksik kayıtları ayrıca kontrol ediyorum.</li>
                <li>YZ’den çalışmanın sorusunu, temel bulgusunu ve sınırlılığını ayrı ayrı özetlemesini istiyorum.</li>
                <li>Özeti kaynakla karşılaştırıp o tümör için mevcut yazıya eklenecek bir bilgi olup olmadığına bakıyorum.</li>
              </ol>
              <p>Yayın kontrolü ayrı çalışıyor. GitHub’da kayıt olduğu hâlde yazı sitede görünmüyorsa bana haber veriyor.</p>
            </details>
            <a href="/makale-takip/">Patoloji Radarı →</a>
          </article>
          <article>
            <span>02 / Toplantılar</span>
            <h3>Konsensus toplantıları</h3>
            <p>Toplantı başlığını, tarihini, saatini ve katılım bağlantısını Google Takvim’e bir kez giriyorum. Meslektaşlarım takvimden programı görebiliyor, Telegram’dan toplantıya 15 dakika kala hatırlatma alabiliyor.</p>
            <details>
              <summary>Takvimden duyuruya nasıl geçiyorum?</summary>
              <ol>
                <li>Çalışma grubunun duyurusundaki saatle afişteki saati karşılaştırıyorum. Afiş olsa da katılım bağlantısını ayrıca metne ekliyorum. Böylece telefonda adresi resimden okumak gerekmiyor.</li>
                <li>WhatsApp için denediğim sistem GitHub Actions üzerinde çalışıyor. Bilgisayarım kapalıyken de takvimi tarayabiliyor. Tekil toplantıları seçiyor, tüm gün süren ve tekrarlayan kayıtları atlıyor.</li>
                <li>Başlangıçtan 15 dakika öncesini hesaplıyor. İşlem gecikirse beş dakikalık bir pay var. Sonucu belirsiz bir gönderimi otomatik tekrarlamıyor.</li>
              </ol>
              <MeetingExample />
              <p>WhatsApp kanalı deneme aşamasında. Oturum kapanırsa veya zamanlayıcı geç çalışırsa mesaj kaçabilir. <a href="/makale-takip/">Telegram ve WhatsApp kanalları</a> üzerinden duyurular takip edilebilir.</p>
            </details>
            <a href="https://konsensus.bolt.host/">Toplantı takvimi →</a>
          </article>
          <article>
            <span>03 / Moleküler patoloji</span>
            <h3>NGS ve IGV inceleme sırası</h3>
            <p>NGS sonuçlarında hangi varyantlara önce bakacağımı düzenliyorum. İlgili genom bölgesini IGV’de açarak okuma düzeyindeki bulguları kendim inceliyorum.</p>
            <details>
              <summary>İki farklı organ adı varsa</summary>
              <p>Örneğin endometrium kökenli bir tümörün örneği akciğerden alınmış olabilir. Bu nedenle primer tümör ile örnek yerini ayrı alanlarda tutuyorum. Yazılımın önerdiği organ, benim belirttiğim primerin üzerine yazılmıyor.</p>
              <p>Bu araç inceleme sırasını düzenliyor. Varyantın yorumunu ve rapor kararını patolog veriyor. Aşağıdaki bağlantıda panel kapsamı yer alıyor.</p>
            </details>
            <a href="/ngs/">NGS paneli →</a>
          </article>
          <article>
            <span>04 / Günlük yaşam</span>
            <h3>Hastane yemek menüsü</h3>
            <p>Menüyü her gün yeniden yazmak yerine Google E-Tablolar’da <code>IMPORTHTML</code> ile hastanenin yayımladığı tabloyu alıyorum. Öğle ve akşam yemeklerini tarihe göre eşleştiriyorum.</p>
            <details>
              <summary>Menü değişirse yorum ne oluyor?</summary>
              <p>YZ ile gelecek günlerin kısa yorumlarını önceden hazırlayabiliyorum. Ekranda yalnız bugünün yorumu görünüyor. Menü değişirse yorum yenileniyor, yemek bilgisi boşsa eski yorum kaldırılıyor.</p>
              <p>Aynı düzen bir ders programına da uyarlanabilir. Tarih ve ders adı eşleştirilir, sınıf değiştiğinde yalnız o dersin duyurusu yenilenir.</p>
            </details>
            <a href="/hastane-yemek/">Hastane yemek listesi →</a>
          </article>
          <article>
            <span>05 / Yayın bildirimleri</span>
            <h3>İlgi alanına göre makale seçimi</h3>
            <p>Her sabah aynı dergilerin sayfalarını açmak yerine Google Apps Script ile PubMed’i tarayıp yeni yayınları e-postayla listeleyen bir araç hazırladım.</p>
            <details>
              <summary>Bir alt dal için nasıl uyarlanabilir?</summary>
              <p>Meme patolojisi için hazırladığım Telegram botunda HER2, ER, PR ve Nottingham derecesi gibi ifadelere puan veriyorum. Bu puan makalenin ilgi alanımla ilişkisini gösteriyor. Çalışmanın bilimsel kalitesini ayrıca değerlendiriyorum.</p>
              <p>Benzer bir liste başka bir çalışma grubunun dergi ve terimleriyle kurulabilir. İlk haftalarda en yararlı kontrol, listenin altına düşen ama okunması gereken yayınları bulup terimleri buna göre güncellemek.</p>
            </details>
            <a href="/makale-takip/">Alanlara göre yayın kanalları →</a>
          </article>
          <article>
            <span>06 / Dosya aktarımı</span>
            <h3>NGS dosyaları yarıda kalınca</h3>
            <p>Büyük bir aktarım kesildiğinde hangi dosyaların tamamlandığını tek tek araştırmak zaman alıyor. Bunun için bilgisayarımda çalışan, tarayıcıdan yönettiğim bir indirme aracı geliştirdim.</p>
            <details>
              <summary>Yeniden başlarken neye bakıyorum?</summary>
              <p>Program kaynak klasörün listesini, dosya boyutlarını ve varsa sunucunun sağladığı bütünlük bilgilerini alıyor. Hedef klasörde önceki dosyalar varsa doğrulayıp devam etme veya yeni klasör seçme seçenekleri sunuyor.</p>
              <p>Bu örnekte kararlar açık kurallara dayanıyor. Hangi dosyanın eksik olduğunu bulmak için içeriğini bir yapay zekâ modeline göndermek gerekmiyor.</p>
            </details>
          </article>
        </div>
        <aside>
          <h2>İlk deneme için küçük bir örnek</h2>
          <p>Bir dergi kulübü için üç sütun yeterli olabilir. İlk sütuna PMID, ikinciye tartışılacak soru, üçüncüye kaynak kontrolünün sonucu yazılır. Aynı PMID ikinci kez geldiğinde tablo uyarı verir. YZ’ye de yalnızca makalenin özetiyle şu soru yöneltilebilir.</p>
          <blockquote>“Bu çalışmanın hangi soruyu araştırdığını ve hangi soruyu yanıtsız bıraktığını birer cümleyle açıkla. Yalnızca verilen özetteki bilgileri kullan.”</blockquote>
          <a href="/github/">Açık kaynak olarak paylaştığım diğer projeler →</a>
        </aside>
      </div>
      <details className="mc-archive">
        <summary>SDÜ ve Üniversite · Ders notları ve öğrenci kaynakları</summary>
      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {ARCHIVE_LINKS.map((item) => {
          const Icon = item.icon;
          const isExternal = !item.page && 'externalUrl' in item;

          const cardContent = (
            <div className="flex items-start gap-4">
              <div
                className="shrink-0 w-11 h-11 rounded-xl flex items-center justify-center text-white"
                style={{ backgroundColor: item.color }}
              >
                <Icon size={22} aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 mb-1 group-hover:text-blue-700 transition-colors">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-500 m-0">
                  {item.description}
                </p>
              </div>
            </div>
          );

          if (isExternal) {
            return (
              <a
                key={item.title}
                href={(item as { externalUrl: string }).externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group block rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all no-underline"
              >
                {cardContent}
              </a>
            );
          }

          const href = item.page ? `/${item.page}/` : '#';

          return (
            <a
              key={item.title}
              href={href}
              onClick={(e) => {
                e.preventDefault();
                if (item.page && onNavigate) onNavigate(item.page);
              }}
              className="group block rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all no-underline"
            >
              {cardContent}
            </a>
          );
        })}
      </div>
      </details>
    </PageContainer>
  );
}
