export type DentalVoteDay = { date: string; count: number; sum: number };

export function parseDentalVoteSummary(csv: string): DentalVoteDay[] {
  const rows = csv.replace(/^\uFEFF/, '').split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const cells = (line: string) => line.split(',').map(value => value.trim().replace(/^"|"$/g, ''));
  if (rows.length === 0 || cells(rows[0]).slice(0, 3).join(',') !== 'date,count,sum') {
    throw new Error('Geçersiz puan özeti');
  }
  const days: DentalVoteDay[] = [];
  const seen = new Set<string>();
  for (const line of rows.slice(1)) {
    const [date, countRaw, sumRaw] = cells(line);
    if (!date && !countRaw && !sumRaw) continue;
    const count = Number(countRaw);
    const sum = Number(sumRaw);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || seen.has(date) ||
      !Number.isSafeInteger(count) || count <= 0 || !Number.isSafeInteger(sum) || sum < count || sum > 5 * count) {
      throw new Error('Geçersiz puan satırı');
    }
    seen.add(date);
    days.push({ date, count, sum });
  }
  return days;
}

export function calculateDentalVoteStats(days: DentalVoteDay[], today: string) {
  const daily = days.find(day => day.date === today);
  const total = days.filter(day => day.date <= today).reduce((acc, day) => ({
    count: acc.count + day.count, sum: acc.sum + day.sum,
  }), { count: 0, sum: 0 });
  return {
    todayCount: daily?.count ?? 0,
    todayAverage: daily ? daily.sum / daily.count : null,
    totalCount: total.count,
    totalAverage: total.count ? total.sum / total.count : null,
  };
}

export type DentalMenuDay = { date: string; items: string[] };

/** Monday–Sunday, using the caller's Istanbul calendar date (not the browser time zone). */
export function getDentalWeek(today: string) {
  const date = new Date(today + 'T12:00:00Z');
  date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 6) % 7);
  const start = date.toISOString().slice(0, 10);
  date.setUTCDate(date.getUTCDate() + 6);
  return { start, end: date.toISOString().slice(0, 10) };
}

export const DENTAL_WEEK_MIN_VOTES = 5;

export function getDentalWeeklyChampion(days: DentalVoteDay[], menus: DentalMenuDay[], today: string) {
  const { start } = getDentalWeek(today);
  const menuMap = new Map(menus.filter(menu => menu.items.length > 0).map(menu => [menu.date, menu]));
  const candidates = days.filter(vote => vote.date >= start && vote.date <= today &&
    vote.count >= DENTAL_WEEK_MIN_VOTES && menuMap.has(vote.date));
  // Compare exact averages by cross multiplication; more ratings wins an exact tie,
  // then the earlier date for a stable result independent of input order.
  candidates.sort((a, b) => b.sum * a.count - a.sum * b.count ||
    b.count - a.count || a.date.localeCompare(b.date));
  const vote = candidates[0];
  if (!vote) return null;
  return { menu: menuMap.get(vote.date)!, average: vote.sum / vote.count, count: vote.count };
}
