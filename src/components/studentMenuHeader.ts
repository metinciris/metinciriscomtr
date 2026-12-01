// A metadata row (for example "Güncellendi") is not a menu header.
export function findStudentMenuHeader(rows: string[][]): number {
  return rows.findIndex(row => {
    const labels = row.map(cell => cell.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr-TR'));
    return labels.includes('tarih') &&
      labels.some(label => /^(öğle|akşam) menü(sü)?$/.test(label));
  });
}
