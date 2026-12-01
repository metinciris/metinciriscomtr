const datePattern = /^\d{1,2}[./-]\d{1,2}[./-]\d{4}$/;
const normalizeLabel = (value: string) =>
  value.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr-TR');

export function parseStudentMenuHeader(rows: string[][]): { index: number; labels: string[] } {
  for (const [index, row] of rows.entries()) {
    const labels = row.map(normalizeLabel);
    if (labels.includes('tarih') && labels.some(label => /^(öğle|akşam) menü(sü)?$/.test(label))) {
      return { index, labels };
    }

    // Google Visualization can omit labels in its date and numeric columns.
    // Only recover those columns when the known six-column layout and a date below it agree.
    if (
      labels.length === 6 && labels[0] === '' && labels[1] === 'gün' &&
      /^öğle menü(sü)?$/.test(labels[2]) && /^akşam menü(sü)?$/.test(labels[4]) &&
      (labels[3] === '' || labels[3] === 'öğle kcal') &&
      (labels[5] === '' || labels[5] === 'akşam kcal') &&
      rows.slice(index + 1).some(data => datePattern.test(data[0] || ''))
    ) {
      return { index, labels: ['tarih', labels[1], labels[2], 'öğle kcal', labels[4], 'akşam kcal'] };
    }
  }

  return { index: -1, labels: [] };
}
