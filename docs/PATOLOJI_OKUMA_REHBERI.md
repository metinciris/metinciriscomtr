# Patoloji okuma rehberi

`/baktigim-biyopsiler/` altındaki 13 görselli ilgi/inceleme alanı ve 7 resimsiz Diğer Patoloji Alanları ayrı, kalıcı bölüm adreslerine sahiptir. Diğer alanlar kişisel uzmanlık iddiası değildir; blogda işlenen konular için okuma bölümleridir. Bölümler genel hasta bilgilendirmesi ve ilgili yayımlanmış blog yazılarına bağlantılar içerir. Bu bir WHO sınıflandırma dizini değildir; kitap metni veya tümör taksonomisi kopyalanmaz.

- Bölüm ve konu tanımları: `src/data/pathologyGuide.ts`.
- Yerleşim ve otomatik bağlantı mantığı: `src/utils/pathologyGuideLinks.js`.
- Her normal site derlemesinde sadece açık Blog etiketli yazılardan bölüm bazlı küçük `articles.json` ve indekslenebilir HTML üretilir. Okur GitHub API'ye bağlanmaz.
- Öncelik: açıkça seçilmiş kalıcı issue numaraları, isteğe bağlı editoryal `Rehber: <bölüm-id>/<konu-id>` etiketi ve ardından başlığın ölçülü eşleştirilmesi. Örneğin `Rehber: bas-boyun/tukuruk-bezleri`.
- Patoloji Radarı yazıları hiçbir bağlantı yöntemiyle rehbere eklenmez; blogda yayımlanmaya devam eder. Numaralı seriler otomatik topluca eklenmez. Gerçekten ilgili tekil konu yazılarına editoryal etiket veya issue numarası ile bağlantı verilebilir. Otomatik eşleme yalnız başlık üzerinden çalışır. Nadir ve organ adı bulunmayan tümörlerde editoryal etiket kullanılır; örneğin `Rehber: jinekopatoloji/over-tuba` veya `Rehber: meme/karsinomlar`. Belirsiz yazılar otomatik olarak yanlış bir konuya zorlanmaz.
- Bir blog başlığı değişse de seçilmiş issue numarasıyla bağlantı korunur; adres yazının güncel yayımlanan kalıcı adresinden alınır. Kapanan veya yayımlanmayan issue için bağlantı gösterilmez.
- Her bölümde aynı yazı en fazla bir kez gösterilir. Bir yazı farklı uzmanlık alanları açısından ilgiliyse farklı bölümlerde yer alabilir. Rehberde henüz yazı bulunmayan konular açıkça belirtilir, boş URL üretilmez.
- Yeni konu ve tümör yazısı eklendiğinde `npm run test`, `npm run build`, `npm run verify:build` kontrol edilir. Mevcut blog arşivi ve Issue yayın davranışı değiştirilmez.
