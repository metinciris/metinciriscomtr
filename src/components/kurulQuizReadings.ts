import galleryReadings from '../pages/galeri-tour/readings.json';

// Link only reviewed question/slide pairs. The same slide might be reused
// in a future question with a different answer topic.
const galleryByQuestion: Partial<Record<string, keyof typeof galleryReadings>> = {
  'k3-g03': '028',
  'k4-g05': '035',
  'k4-g06': '017',
  'k4-g08': '018',
  'k5-g10': '044',
  'k6-g14': '050',
  'pratik-d01': '020',
  'pratik-d02': '063',
  'pratik-d07': '033',
  'pratik-d09': '054',
  'pratik-d11': '051',
  'pratik-d12': '013',
};

export function getKurulQuizReading(questionId: string) {
  const galleryId = galleryByQuestion[questionId];
  if (!galleryId) return undefined;
  const reading = galleryReadings[galleryId];
  const issueNumber = reading.path.match(/-(\d+)\/$/)?.[1];
  // Prefer permanent issue-number URLs; the gallery can retain its old aliases.
  return { title: reading.title, path: issueNumber ? `/blog/yazi-${issueNumber}/` : reading.path };
}
