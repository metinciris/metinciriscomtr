// Fold Turkish spelling for search only; display the original title and excerpt.
export function foldBlogSearch(value) {
  return value.toLowerCase().replaceAll('ı', 'i').normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

const aliases = [
  ['lgfms', 'low grade fibromyxoid sarcoma', 'dusuk dereceli fibromiksoid sarkom'],
  ['sef', 'sclerosing epithelioid fibrosarcoma', 'sklerozan epiteloid fibrosarkom'],
  ['mfs', 'myxofibrosarcoma', 'miksofibrosarkom'],
  ['gist', 'gastrointestinal stromal tumor', 'gastrointestinal stromal tumorler'],
  ['ivlbcl', 'intravascular large b cell lymphoma', 'intravaskuler buyuk b hucreli lenfoma'],
  ['mmnst', 'malignant melanotic nerve sheath tumor', 'malign melanotik sinir kilifi tumoru'],
  ['clear cell', 'seffaf hucreli', 'berrak hucreli'],
];

export function blogTitleAliases(title) {
  const words = ' ' + foldBlogSearch(title) + ' ';
  return aliases.filter(group => group.some(term => words.includes(' ' + term + ' '))).flat().join(' ');
}
