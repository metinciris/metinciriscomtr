// A small, editorially selected reading route between actual guide topics.
// Keys use stable section/topic IDs, never titles, and are independent of
// blog matching or the pinned foundational reading order. Not a taxonomy.
export const GUIDE_RELATED_TOPICS = {
  'endokrin/tiroid': ['sitopatoloji/tiroid-iiab', 'molekuler/ihk', 'molekuler/molekuler-yontemler'],
  'endokrin/paratiroid': ['sitopatoloji/tiroid-iiab', 'endokrin/tiroid'],
  'endokrin/hipofiz': ['santral-sinir-sistemi/diger-sss', 'molekuler/ihk'],
  'endokrin/adrenal': ['metastaz/koken', 'molekuler/ihk'],
  'sitopatoloji/tiroid-iiab': ['endokrin/tiroid', 'endokrin/paratiroid', 'molekuler/molekuler-yontemler'],
  'sitopatoloji/tukuruk': ['bas-boyun/tukuruk-bezleri', 'hematopatoloji/lenfoid', 'molekuler/ihk'],
  'sitopatoloji/diger-ornekler': ['uriner/mesane', 'meme/raporlama-ve-belirtecler', 'torasik/akciger'],
  'bas-boyun/tukuruk-bezleri': ['sitopatoloji/tukuruk', 'molekuler/molekuler-yontemler', 'bas-boyun/agiz-cene'],
  'bas-boyun/sinonazal': ['bas-boyun/agiz-cene', 'bas-boyun/larinks', 'molekuler/molekuler-yontemler'],
  'bas-boyun/agiz-cene': ['bas-boyun/tukuruk-bezleri', 'bas-boyun/larinks', 'kemik-yumusak-doku/kemik'],
  'bas-boyun/larinks': ['bas-boyun/agiz-cene', 'bas-boyun/sinonazal'],
  'hepatobiliyer-pankreas/karaciger': ['hepatobiliyer-pankreas/safra', 'metastaz/koken'],
  'hepatobiliyer-pankreas/safra': ['hepatobiliyer-pankreas/karaciger', 'hepatobiliyer-pankreas/pankreas', 'ngs/ngs-inceleme'],
  'hepatobiliyer-pankreas/pankreas': ['hepatobiliyer-pankreas/safra', 'sitopatoloji/diger-ornekler', 'ngs/ngs-inceleme'],
  'uriner/nefropatoloji': ['uriner/bobrek-tumorleri', 'konsultasyon/ayirici-tani'],
  'uriner/bobrek-tumorleri': ['uriner/nefropatoloji', 'endokrin/tiroid', 'molekuler/ihk'],
  'uriner/mesane': ['sitopatoloji/diger-ornekler', 'uriner/prostat', 'ngs/varyant-yorum'],
  'uriner/prostat': ['uriner/mesane', 'molekuler/ihk', 'metastaz/koken'],
  'uriner/testis': ['torasik/plevra-mediasten', 'jinekopatoloji/over-tuba', 'metastaz/koken'],
  'kemik-yumusak-doku/kemik': ['kemik-yumusak-doku/yumusak-doku', 'kemik-yumusak-doku/damarsal', 'molekuler/molekuler-yontemler'],
  'kemik-yumusak-doku/yumusak-doku': ['kemik-yumusak-doku/kemik', 'kemik-yumusak-doku/damarsal', 'molekuler/molekuler-yontemler'],
  'kemik-yumusak-doku/damarsal': ['kemik-yumusak-doku/yumusak-doku', 'kardiyovaskuler/damar', 'dermatopatoloji/inflamatuvar'],
  'frozen/frozen-inceleme': ['jinekopatoloji/over-tuba', 'uriner/prostat', 'konsultasyon/ayirici-tani'],
  'molekuler/ihk': ['metastaz/koken', 'molekuler/molekuler-yontemler', 'ngs/varyant-yorum'],
  'molekuler/molekuler-yontemler': ['molekuler/ihk', 'ngs/ngs-inceleme', 'ngs/varyant-yorum'],
  'ngs/ngs-inceleme': ['ngs/varyant-yorum', 'molekuler/molekuler-yontemler', 'molekuler/ihk'],
  'ngs/varyant-yorum': ['ngs/ngs-inceleme', 'molekuler/molekuler-yontemler', 'molekuler/ihk'],
  'metastaz/koken': ['molekuler/ihk', 'konsultasyon/ayirici-tani', 'torasik/akciger'],
  'konsultasyon/ayirici-tani': ['metastaz/koken', 'molekuler/ihk', 'frozen/frozen-inceleme'],
  'deneysel/arastirma': ['molekuler/molekuler-yontemler', 'ngs/ngs-inceleme'],
  'santral-sinir-sistemi/gliom': ['santral-sinir-sistemi/diger-sss', 'molekuler/molekuler-yontemler', 'ngs/varyant-yorum'],
  'santral-sinir-sistemi/meningiom': ['santral-sinir-sistemi/diger-sss', 'molekuler/ihk', 'molekuler/molekuler-yontemler'],
  'santral-sinir-sistemi/diger-sss': ['santral-sinir-sistemi/gliom', 'santral-sinir-sistemi/meningiom', 'endokrin/hipofiz'],
  'meme/benign-ve-fibroepitelyal': ['meme/karsinomlar', 'meme/raporlama-ve-belirtecler', 'kemik-yumusak-doku/yumusak-doku'],
  'meme/karsinomlar': ['meme/raporlama-ve-belirtecler', 'meme/benign-ve-fibroepitelyal', 'metastaz/koken'],
  'meme/raporlama-ve-belirtecler': ['meme/karsinomlar', 'molekuler/ihk', 'ngs/varyant-yorum'],
  'jinekopatoloji/endometrium-uterus': ['jinekopatoloji/serviks-vulva-vajina', 'jinekopatoloji/over-tuba', 'ngs/varyant-yorum'],
  'jinekopatoloji/serviks-vulva-vajina': ['jinekopatoloji/endometrium-uterus', 'sitopatoloji/diger-ornekler', 'molekuler/ihk'],
  'jinekopatoloji/over-tuba': ['jinekopatoloji/endometrium-uterus', 'frozen/frozen-inceleme', 'metastaz/koken'],
  'jinekopatoloji/trofoblastik': ['jinekopatoloji/endometrium-uterus', 'jinekopatoloji/over-tuba'],
  'gastrointestinal/ozofagus-mide': ['gastrointestinal/ince-bagirsak-appendiks', 'gastrointestinal/gist', 'molekuler/ihk'],
  'gastrointestinal/kolon-rektum': ['gastrointestinal/ince-bagirsak-appendiks', 'metastaz/koken', 'ngs/varyant-yorum'],
  'gastrointestinal/ince-bagirsak-appendiks': ['gastrointestinal/kolon-rektum', 'gastrointestinal/ozofagus-mide', 'jinekopatoloji/over-tuba'],
  'gastrointestinal/gist': ['gastrointestinal/ozofagus-mide', 'kemik-yumusak-doku/yumusak-doku', 'molekuler/molekuler-yontemler'],
  'torasik/akciger': ['torasik/plevra-mediasten', 'metastaz/koken', 'ngs/ngs-inceleme'],
  'torasik/plevra-mediasten': ['torasik/akciger', 'uriner/testis', 'molekuler/ihk'],
  'dermatopatoloji/melanositik': ['dermatopatoloji/epitelyal-adneksiyal', 'molekuler/ihk', 'metastaz/koken'],
  'dermatopatoloji/epitelyal-adneksiyal': ['dermatopatoloji/melanositik', 'dermatopatoloji/inflamatuvar', 'bas-boyun/tukuruk-bezleri'],
  'dermatopatoloji/inflamatuvar': ['hematopatoloji/lenfoid', 'kemik-yumusak-doku/damarsal', 'dermatopatoloji/epitelyal-adneksiyal'],
  'hematopatoloji/lenfoid': ['hematopatoloji/kemik-iligi', 'sitopatoloji/tukuruk', 'dermatopatoloji/inflamatuvar'],
  'hematopatoloji/kemik-iligi': ['hematopatoloji/lenfoid', 'molekuler/molekuler-yontemler'],
  'kardiyovaskuler/kalp': ['kardiyovaskuler/damar'],
  'kardiyovaskuler/damar': ['kardiyovaskuler/kalp', 'kemik-yumusak-doku/damarsal', 'uriner/nefropatoloji'],
};

// Both static build and React resolve the same authored links against the
// actual guide, so a removed/renamed destination cannot produce a broken link.
export function relatedGuideTopics(sections, sectionId, topicId, guideUrl) {
  const source = `${sectionId}/${topicId}`;
  const targets = GUIDE_RELATED_TOPICS[source] || [];
  const seen = new Set([source]);
  return targets.flatMap(key => {
    if (seen.has(key)) return [];
    seen.add(key);
    const [targetSectionId, targetTopicId] = key.split('/');
    const section = sections.find(s => s.id === targetSectionId);
    const topic = section?.topics.find(t => t.id === targetTopicId);
    if (!section || !topic) return [];
    return [{
      href: guideUrl(section.id) + '#' + topic.id,
      sectionTitle: section.title,
      topicTitle: topic.title,
    }];
  });
}
