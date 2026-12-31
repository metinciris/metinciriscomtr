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

- Her blog yazısının altında yalnız gerçekten o yazıyı içeren rehber bölüm ve konu bağlantıları otomatik olarak **Patoloji Okuma Rehberi** başlığı altında gösterilir. Statik HTML ve React görünümü aynı eşleştirme işlevini kullanır; konuya eşleşmeyen ve Patoloji Radarı yazılarında boş alan gösterilmez. PAX8, PanCK, AMACR, CD30, SOX10, CDX2, SATB2, sinaptofizin, GFAP ve S100 başlıklı bağımsız yazılar İHK konusuna otomatik bağlanır. Blog adresleri ve Issues metinleri değişmez.

- **Temel okuma** sırası `src/data/pathologyGuidePins.js` içindeki bölüm/konu → sıralı issue numaraları ile belirlenir. Bu sıralama editoryaldir, trafik veya tarihe dayanmaz. Yeni blog yazıları sabit sırayı değiştirmez; diğer ilgili yazılar alfabetik olarak otomatik eklenir. Kapalı/yayımlanmayan veya Radar yazıları sabitlenmiş olsa dahi gösterilmez. Yeterli genel yazısı olmayan konulara zorunlu temel okuma eklenmez. Satırların sırası değiştirilerek okuma sırası güncellenebilir; yazı adresleri değişmez.

- Her konunun sonunda **İlgili konular** alanı, `src/utils/pathologyGuideRelated.js` içindeki seçili bölüm/konu kimliklerine göre doğrudan ilgili rehber başlığına gider. Kısa, editoryal olarak seçilmiş bağlantılar hem statik HTML hem React görünümünde aynı işlevden üretilir. Blog ve sabit temel okuma sırası değişmez; başlık değişikliği URL'yi etkilemez. Silinen hedefler üretilmez, CI mevcut kimlikleri ve HTML bağlantılarını kontrol eder.
