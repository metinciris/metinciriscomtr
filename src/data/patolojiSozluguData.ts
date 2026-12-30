export interface Term {
    word: string;
    definition: string;
    category?: string;
    aliases?: string[];
}

export interface FAQ {
    question: string;
    answer: string;
}

const term = (word: string, definition: string, category: string, aliases: string[] = []): Term =>
    ({ word, definition, category, aliases });

export const GLOSSARY_NOTICE = {
    title: 'Rapor bir bütündür',
    text: 'Bu sözlük ve terim bulma aracı yalnızca genel bilgilendirme içindir. Bir terimin raporda geçmesi, o bulgunun saptandığı anlamına gelmez. Örneğin “malignite izlenmedi” ile “malignite saptandı” aynı şey değildir. Rapor bir bütün olarak değerlendirilir.',
    guidance: 'Sonuçlarınızı mutlaka biyopsiyi alan ve tedavinizi planlayan doktorunuzla görüşmelisiniz.',
} as const;

export const TERMS: Term[] = [
    term('Adenokarsinom', 'Bez yapısı oluşturabilen veya salgı yapma özelliği taşıyan hücrelerden gelişen bir kanser türüdür.', 'Tümör', ['adenokarsinoma', 'adenokarsinomun']),
    term('Abse', 'İltihap hücreleri ve doku artıklarından oluşan irin birikimidir.', 'Enfeksiyon', ['apse']),
    term('Atipi / Atipik', 'Hücrelerin beklenenden farklı görünmesidir. Tek başına kanser anlamına gelmez; nedeni diğer bulgularla birlikte değerlendirilir.', 'Hücre Yapısı', ['atipisi']),
    term('Benign', 'İyi huylu anlamına gelir. Bu tür tümörler kanser değildir; bazıları yerleşimi veya büyümesi nedeniyle tedavi gerektirebilir.', 'Genel', ['bening', 'benignite', 'iyi huylu']),
    term('Biyopsi', 'Tanı amacıyla hücre veya doku örneği alınmasıdır. Alınan örnek patoloji laboratuvarında incelenir.', 'İşlem'),
    term('Diferansiasyon', 'Tümör hücrelerinin normal hücrelere ne kadar benzediğini ifade eder. İyi, orta veya az diferansiye gibi ifadelerin anlamı tümör tipine göre değerlendirilir.', 'Hücre Yapısı', ['diferansiyasyon', 'diferansiye', 'diferansiye tümör', 'differentiation']),
    term('Displazi', 'Hücrelerin görünüm ve dizilimindeki anormal değişikliktir. Bazı organlarda kanser gelişme riskiyle ilişkili olabilir; invaziv kanserle aynı şey değildir.', 'Hücre Yapısı', ['displastik']),
    term('Evre (Stage)', 'Hastalığın vücuttaki yaygınlığını tanımlar. Tümörün yerel yayılımı, lenf düğümleri ve uzak organlar gibi bilgiler kullanılabilir.', 'Tanı', ['evre', 'stage', 'evreleme']),
    term('Hiperplazi', 'Bir dokuda hücre sayısının artmasıdır. Çoğu zaman bir uyarana yanıt olarak gelişir; türüne göre anlamı değişir.', 'Hücre Yapısı', ['hiperplastik']),
    term('İn situ', 'Anormal neoplastik hücrelerin kaynaklandığı doku içinde sınırlı kalmasıdır. Çevre destek dokuya invazyon gösterilmemiştir. Türüne göre izlem veya tedavi gerekebilir.', 'Tümör', ['in-situ']),
    term('İnflamasyon', 'Doku hasarı, enfeksiyon veya bağışıklık sistemi gibi nedenlerle gelişen iltihabi yanıttır. Her inflamasyon enfeksiyon demek değildir.', 'Genel', ['inflamatuvar', 'iltihap', 'yangı']),
    term('İnvazyon', 'Tümör hücrelerinin kaynaklandığı bölgenin sınırını aşarak çevre dokuya ilerlemesidir. Bir raporda “invazyon izlenmedi” denmesi, bu bulgunun görülmediğini ifade eder.', 'Tümör', ['invaziv', 'invasiv', 'invasion']),
    term('Karsinom', 'Deri, bezler ve organların iç yüzeyleri gibi epitel hücrelerinden gelişen bir kanser grubudur.', 'Tümör', ['karsinoma']),
    term('Kist', 'Genellikle sıvı veya yarı katı içerik barındıran kese biçimli yapıdır. Kistin türü, duvarı ve içeriği önemlidir.', 'Genel', ['kistik']),
    term('Lenfovasküler İnvazyon', 'Tümör hücrelerinin lenf veya kan damarlarında görülmesidir. Bazı tümörlerde yayılma riski değerlendirilirken kullanılır; tek başına uzak metastaz anlamına gelmez.', 'Tanı', ['lenfatik invazyon', 'vasküler invazyon', 'lenfo vasküler invazyon', 'LVI', 'LVİ']),
    term('Lezyon', 'Bir doku veya organda olağandan farklı görülen alandır. İyi huylu, iltihabi veya başka bir türde olabilir.', 'Genel', ['lezyonu']),
    term('Malign', 'Kötü huylu anlamına gelir ve kanser niteliğindeki tümörleri tanımlar. “Malignite saptanmadı” ifadesindeki olumsuzluk önemlidir.', 'Genel', ['malignite', 'malignensi', 'malignant', 'kötü huylu']),
    term('Metaplazi', 'Bir hücre tipinin yerini başka bir olgun hücre tipinin almasıdır. Bazı durumlarda uzun süreli tahrişle ilişkilidir; tek başına kanser değildir.', 'Hücre Yapısı', ['metaplastik']),
    term('Metastaz', 'Bir kanserin başladığı bölgeden başka bir bölgede tümör odağı oluşturmasıdır. Lenf düğümü metastazı ile uzak organ metastazı aynı evre anlamına gelmeyebilir.', 'Tümör', ['metastatik']),
    term('Mitoz', 'Hücrenin bölünmesidir. Patolog, bazı tümörlerde mikroskopta saptanan mitoz sayısını değerlendirir; her tümörde anlamı aynı değildir.', 'Hücre Yapısı', ['mitotik', 'mitoz sayısı']),
    term('Nekroz', 'Doku veya hücrelerin ölmesidir. Kanlanma bozukluğu, enfeksiyon veya başka nedenlerle oluşabilir; tek başına kanser göstergesi değildir.', 'Genel', ['nekrotik']),
    term('Neoplazi', 'Hücrelerin olağandan farklı biçimde çoğalmasıyla oluşan yeni doku gelişimidir. İyi huylu veya kötü huylu olabilir.', 'Tümör', ['neoplastik', 'neoplazm']),
    term('Nükleer Derece (Grade)', 'Hücre çekirdeklerinin görünümüne göre belirlenen derecedir. Bu değerlendirme bazı tümörleri sınıflandırmada kullanılır; hastalığın evresiyle aynı şey değildir.', 'Tanı', ['nükleer derece', 'nükleer grade', 'nuclear grade']),
    term('Perinöral İnvazyon', 'Tümör hücrelerinin sinir çevresinde veya sinir kılıfında görülmesidir. Bazı tümörlerde tedavi planına katkı sağlayan bir bulgudur.', 'Tanı', ['perineural invasion', 'PNI', 'PNİ']),
    term('Polip', 'Mukoza adı verilen iç yüzeyden çıkıntı yapan saplı veya sapsız oluşumdur. Poliplerin farklı türleri vardır; her polip kanser değildir.', 'Genel', ['polipoid']),
    term('Prognoz', 'Hastalığın zaman içinde nasıl seyredeceğine ilişkin tıbbi öngörüdür. Tek bir patoloji bulgusuyla kesin olarak belirlenmez.', 'Genel', ['prognostik']),
    term('Reaktif', 'Dokunun tahriş, hasar veya iltihap gibi bir etkene yanıt olarak gösterdiği değişiklikleri ifade eder; tek başına tümör anlamına gelmez.', 'Hücre Yapısı', ['reaksiyon', 'reaktiv']),
    term('Rezeksiyon', 'Bir doku veya organın bir bölümünün ya da tümünün ameliyatla çıkarılmasıdır.', 'İşlem', ['eksizyon', 'rezeksiyonu']),
    term('Sitoloji', 'Tek tek hücrelerin veya küçük hücre gruplarının mikroskop altında incelenmesidir. Örneğin smear veya iğne aspirasyonu bu yöntemle değerlendirilebilir.', 'İşlem', ['sitolojik', 'smear']),
    term('Adenom', 'Genellikle bez yapılarından gelişen iyi huylu tümördür. Bazı organlardaki adenomlar kanser gelişme riski bakımından takip edilir.', 'Tümör', ['adenomu', 'adenomatöz']),
    term('Tümör', 'Dokuda anormal hücre çoğalmasıyla oluşan oluşumdur. Tümör sözcüğü her zaman kanser demek değildir.', 'Tümör', ['tumor', 'tümöral']),
    term('Cerrahi sınır', 'Ameliyatla çıkarılan dokunun kenarıdır. İlgili sınırda tümör hücresi bulunması veya bulunmaması, ameliyat sonrası değerlendirmede önem taşır.', 'Tanı', ['cerrahi sınırlar', 'cerrahi sınırları', 'rezeksiyon sınırı', 'rezeksiyon sınırları', 'surgical margin', 'margin']),
    term('Histolojik derece (Grade)', 'Tümörün mikroskop altındaki yapısına göre verilen derecedir. Hücrelerin görünümü ve büyüme özellikleri değerlendirilir. Evreden farklıdır.', 'Tanı', ['histolojik derece', 'histolojik derecesi', 'tümör derecesi', 'histolojik grade', 'grade', 'derece', 'grading']),
    term('Lenf nodu (Lenf düğümü)', 'Bağışıklık sisteminin bir parçası olan küçük yapılardır. Kanser ameliyatlarında çıkarılan lenf düğümleri tümör hücresi bulunup bulunmadığı açısından incelenebilir.', 'Tanı', ['lenf nodu', 'lenf nodları', 'lenf nodlarında', 'lenf düğümü', 'lenf düğümleri', 'lenf nodülü', 'lenf bezi', 'lymph node']),
    term('Sentinel lenf nodu', 'Tümör bölgesindeki lenf sıvısının öncelikle ulaştığı bir veya birkaç lenf düğümüdür. Bazı ameliyatlarda özellikle incelenir.', 'Tanı', ['sentinel nod', 'sentinel lenf düğümü']),
    term('TNM', 'Bazı kanserlerin yaygınlığını tanımlamakta kullanılan bir sistemdir. T yerel tümörü, N bölgesel lenf düğümlerini, M uzak metastaz durumunu ifade eder. Anlamı organ ve hastalığa göre değişir.', 'Tanı', ['pTNM', 'cTNM', 'ypTNM']),
    term('Pozitif', 'İncelenen bir testte ya da bulguda aranan özelliğin saptandığını ifade edebilir. Örneğin bir protein boyamasında pozitiflik ile cerrahi sınır pozitifliği farklı anlamlara gelir.', 'Genel', ['pozitifliği', 'pozitiflik', 'positive', 'pozitifleşme']),
    term('Negatif', 'İncelenen örnekte veya testte aranan özelliğin saptanmadığını ifade edebilir. Her negatif sonuç hastalığın tümüyle dışlandığı anlamına gelmez.', 'Genel', ['negatifliği', 'negatiflik', 'negative']),
    term('İmmünohistokimya (İHK)', 'Doku içindeki belirli proteinlerin özel boyalarla gösterilmesidir. Patolog bu testleri tümörün türünü belirlemeye veya bazı tedavi seçeneklerini değerlendirmeye yardımcı olmak için kullanabilir.', 'Ek test', ['immünohistokimya', 'immünohistokimyasal', 'immünhistokimya', 'immünhistokimyasal', 'immunohistochemistry', 'İHK', 'IHK', 'IHC']),
    term('Ki-67', 'Hücrelerin çoğalma etkinliği hakkında bilgi veren bir boyamadır. Sonuç genellikle yüzde olarak belirtilir. Yüzdenin anlamı tümörün türüne ve diğer bulgulara bağlıdır.', 'Ek test', ['Ki67', 'Ki 67', 'MIB-1', 'MIB1']),
    term('HER2', 'Bazı hücrelerin büyümesiyle ilişkili bir proteindir. Özellikle meme kanserinde ve bazı başka tümörlerde değerlendirilir. Testin sonucu tedavi seçeneklerinin planlanmasına katkı sağlayabilir.', 'Ek test', ['HER-2', 'HER 2', 'HER2/neu', 'ERBB2', 'c-erbB-2', 'cerbb2']),
    term('Östrojen reseptörü (ER)', 'Hücrelerin östrojene yanıt vermesini sağlayan proteindir. Özellikle meme kanserinde hormon tedavisi seçeneklerinin değerlendirilmesine yardımcı olur.', 'Ek test', ['östrojen reseptörü', 'östrojen reseptör', 'ER', 'estrogen receptor']),
    term('Progesteron reseptörü (PR)', 'Hücrelerin progesterona yanıt vermesini sağlayan proteindir. Bazı tümörlerde, özellikle meme kanserinde, diğer belirteçlerle birlikte değerlendirilir.', 'Ek test', ['progesteron reseptörü', 'progesteron reseptör', 'PR', 'PgR']),
    term('PD-L1', 'Bağışıklık sistemiyle ilişkili bir proteindir. Bazı kanserlerde bu proteinin boyanması, bağışıklık sistemini hedefleyen ilaçların değerlendirilmesine katkı sağlayabilir. Her tümörde aynı ölçüt kullanılmaz.', 'Ek test', ['PDL1', 'PD L1', 'PD-L1 ekspresyonu']),
    term('Moleküler patoloji / NGS', 'Doku veya hücrelerdeki genetik değişiklikleri inceleyen testlerdir. NGS, birçok gen bölgesinin birlikte araştırılabildiği bir dizileme yöntemidir. Her değişiklik kalıtsal değildir.', 'Ek test', ['moleküler patoloji', 'moleküler test', 'NGS', 'yeni nesil dizileme', 'genetik analiz']),
    term('İn situ hibridizasyon (FISH / ISH)', 'Doku veya hücrelerde belirli DNA ya da RNA dizilerini yerinde araştıran yöntemlerdir. FISH, bu yöntemlerin floresan işaretli olanıdır; hangi değişikliğin araştırıldığı rapora göre anlaşılır.', 'Ek test', ['in situ hibridizasyon', 'in situ hybridization', 'FISH', 'ISH', 'SISH', 'CISH']),
    term('Mutasyon / Varyant', 'Genetik dizideki bir farklılıktır. Bazı farklılıklar hastalıkla ilişkili olabilir, bazıları olmayabilir. Tümörde saptanan değişiklik mutlaka kalıtsal anlamına gelmez.', 'Ek test', ['mutasyon', 'varyant', 'genetik varyant']),
    term('MMR / MSI', 'Hücrelerin DNA onarım sistemi ve DNA dizilerindeki kararsızlıkla ilgili incelemelerdir. Bazı tümörlerde ek değerlendirme, tedavi planı veya kalıtsal risk araştırmasına yardımcı olur.', 'Ek test', ['MMR', 'dMMR', 'pMMR', 'MSI', 'MSS', 'mikrosatellit instabilitesi']),
    term('Makroskopi', 'Patoloji laboratuvarında örneğin çıplak gözle incelenip görünüm, ölçü ve diğer özelliklerinin kayda alınmasıdır.', 'İşlem', ['makroskopik', 'makroskobik', 'makroskobisi']),
    term('Mikroskopi', 'Hazırlanan doku veya hücre kesitlerinin mikroskop altında değerlendirilmesidir. Patolog tanı için bu bulguları diğer bilgilerle birleştirir.', 'İşlem', ['mikroskopik', 'mikroskobik', 'mikroskobisi']),
    term('Parafin blok', 'İşlemden geçirilen doku örneğinin ince kesit alınabilmesi için özel bir madde içine gömülmüş halidir. Gerektiğinde bloktan yeni kesitler hazırlanabilir.', 'İşlem', ['parafin blok', 'parafin blokları', 'parafin bloğu', 'parafin blokta']),
    term('Preparat (Lam)', 'Mikroskop altında incelenmek üzere bir cam üzerine yerleştirilmiş doku veya hücre örneğidir.', 'İşlem', ['preparat', 'preparatlar', 'lam', 'lamlar']),
    term('Frozen (Dondurulmuş kesit)', 'Ameliyat sırasında gerekli olduğunda dondurulan doku örneğinden hızlı mikroskobik inceleme yapılmasıdır. Nihai rapor daha ayrıntılı incelemelerle tamamlanabilir.', 'İşlem', ['frozen', 'frozen section', 'dondurulmuş kesit']),
    term('Yetersiz materyal', 'Örneğin miktarı veya niteliği güvenilir bir değerlendirmeye olanak vermediğinde kullanılan ifadedir. Gerektiğinde yeni örnek veya ek inceleme planlanır.', 'Tanı', ['yetersiz örnek', 'yetersiz materyal', 'tanı için yetersiz', 'değerlendirme için yetersiz']),
    term('Ayırıcı tanı', 'Benzer bulgular oluşturabilen farklı hastalıkların karşılaştırılmasıdır. Raporda bir olasılığın tartışılması, o hastalığın kesin olarak saptandığı anlamına gelmez.', 'Tanı', ['ayırıcı tanısı', 'ayırıcı tanıda', 'differential diagnosis']),
    term('Fibrozis', 'Dokuda bağ dokusunun artmasıdır. Geçirilmiş hasar, inflamasyon veya başka süreçlerle ilişkili olabilir.', 'Genel', ['fibrotik', 'fibröz']),
    term('Granülom', 'Bazı enfeksiyonlarda veya enfeksiyon dışı bağışıklık yanıtlarında görülebilen özel bir iltihabi hücre topluluğudur. Nedeni ek bilgilerle belirlenir.', 'Genel', ['granülomatöz']),
    term('Artık tümör (Rezidü)', 'Tedavi veya ameliyat sonrasında örnekte kalan tümör dokusunu ifade edebilir. Nerede ve nasıl değerlendirildiği raporun tamamından anlaşılır.', 'Tanı', ['rezidü tümör', 'rezidüel tümör', 'rezidüel', 'rezidü', 'artık tümör']),
    term('Tedavi yanıtı', 'Tedaviden sonra tümör dokusunun ne kadar değiştiğini değerlendiren bulgulardır. Bazı hastalıklarda patoloji sonucunda kalan tümör miktarı da belirtilir.', 'Tanı', ['tedaviye yanıt', 'tümör regresyonu', 'regresyon', 'patolojik yanıt']),
    term('Duktal / Lobüler', 'Özellikle meme patolojisinde kullanılan doku yapısı ve tümör tipine ilişkin ifadelerdir. Duktal veya lobüler kelimesinin tek başına görülmesi kanser tanısı değildir.', 'Hücre Yapısı', ['duktal', 'lobüler', 'lobular', 'ductal']),
].sort((a, b) => a.word.localeCompare(b.word, 'tr'));

export const FAQS: FAQ[] = [
    {
        question: "Patoloji raporumda 'Atipi' yazıyor, bu kanser mi demek?",
        answer: "Atipi, hücrelerin beklenenden farklı göründüğünü anlatır. İltihap veya hasara bağlı olabileceği gibi başka incelemeler gerektiren bir değişiklik de olabilir. Tek kelimeyle karar verilemez; doktorunuz raporun tamamını değerlendirecektir."
    },
    {
        question: "Sonuçların çıkması neden uzun sürüyor?",
        answer: "Örnekler laboratuvarda işlenir, kesitler hazırlanır ve mikroskopta değerlendirilir. Bazen ek boyamalar, yeni kesitler, başka bir uzman görüşü veya moleküler test gerekir. Ek inceleme istenmesi tek başına kötü huylu bir hastalık bulunduğunu göstermez."
    },
    {
        question: "Raporda pozitif veya negatif yazması ne demek?",
        answer: "Bu kelimelerin anlamı neyin araştırıldığına bağlıdır. Örneğin bir tedavi belirtecinin pozitif olması ile ameliyat sınırında tümör saptanması aynı anlama gelmez. Negatiflik de her durumda hastalık yok demek değildir."
    },
    {
        question: "Cerrahi sınır negatifse kanser tamamen bitti mi?",
        answer: "Negatif sınır, değerlendirilen ameliyat kenarında tümör hücresi görülmediğini ifade eder. Hastalığın tamamı, yaygınlığı ve ek tedavi gereksinimi diğer bulgularla birlikte klinik ekibiniz tarafından değerlendirilir."
    },
    {
        question: "Evre ve derece aynı şey mi?",
        answer: "Hayır. Evre hastalığın vücuttaki yaygınlığıyla, derece ise tümörün mikroskop altındaki özellikleriyle ilişkilidir. Her ikisi de tümörün türüne göre değerlendirilir."
    },
    {
        question: "Biyopsi yaptırmak kanserin yayılmasına neden olur mu?",
        answer: "Standart biyopsiler genellikle tümör yayılımına neden olmaz; doğru tanı ve tedavi planı için önemli işlemlerdir. Her girişimin kendine özgü riskleri vardır ve bunlar işlemi planlayan hekiminizle görüşülür."
    },
    {
        question: "Raporumu aldım ama hiçbir şey anlamıyorum, ne yapmalıyım?",
        answer: "Patoloji raporları tıbbi terimler içerir. Sözlük terimlerin anlamını öğrenmeye yardımcı olur; tanı, klinik bulgular ve tedavi planı için raporu isteyen doktorunuzla görüşebilirsiniz."
    }
];
