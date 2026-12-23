import { describe, expect, it } from 'vitest';
import { calculateDentalVoteStats, parseDentalVoteSummary, getDentalWeek, getDentalWeeklyChampion } from './dentalMealStats';

describe('dental meal statistics', () => {
  it('calculates daily and vote-weighted all-time averages from the published summary', () => {
    const days = parseDentalVoteSummary('date,count,sum\n2026-12-21,3,12\n2026-12-22,2,9\n2026-12-23,1,5');
    expect(calculateDentalVoteStats(days, '2026-12-22')).toEqual({ todayCount: 2, todayAverage: 4.5, totalCount: 5, totalAverage: 4.2 });
  });
  it('handles a header-only report and missing date without a made-up average', () => {
    expect(calculateDentalVoteStats(parseDentalVoteSummary('"date","count","sum"\r\n'), '2026-12-22')).toEqual({ todayCount: 0, todayAverage: null, totalCount: 0, totalAverage: null });
    expect(calculateDentalVoteStats(parseDentalVoteSummary('date,count,sum\n2026-12-21,1,4'), '2026-12-22').todayAverage).toBeNull();
  });
  it('rejects HTML/error responses, invalid sums and duplicate dates', () => {
    expect(() => parseDentalVoteSummary('<html>Sign in</html>')).toThrow();
    expect(() => parseDentalVoteSummary('date,count,sum\n2026-12-22,1,7')).toThrow();
    expect(() => parseDentalVoteSummary('date,count,sum\n2026-12-22,1,4\n2026-12-22,1,5')).toThrow();
  });
});

describe('weekly dental menu champion', () => {
  const menu = (date: string) => ({ date, items: ['Çorba', 'Pilav'] });
  it('uses Monday–Sunday and handles the year boundary', () => {
    expect(getDentalWeek('2027-01-01')).toEqual({ start: '2026-12-28', end: '2027-01-03' });
    expect(getDentalWeek('2026-12-28').start).toBe('2026-12-28');
    expect(getDentalWeek('2027-01-03').start).toBe('2026-12-28');
  });
  it('excludes future, prior-week, under-five and missing-menu votes', () => {
    const days = [
      {date:'2026-12-20',count:7,sum:35}, {date:'2026-12-21',count:4,sum:20},
      {date:'2026-12-22',count:6,sum:25}, {date:'2026-12-23',count:6,sum:30},
      {date:'2026-12-24',count:8,sum:40},
    ];
    expect(getDentalWeeklyChampion(days, [menu('2026-12-20'),menu('2026-12-21'),menu('2026-12-22'),menu('2026-12-24')], '2026-12-23'))
      .toEqual({menu:menu('2026-12-22'),average:25/6,count:6});
    expect(getDentalWeeklyChampion(days, [menu('2026-12-21')], '2026-12-23')).toBeNull();
  });
  it('ranks exact averages and breaks ties deterministically', () => {
    const days = [
      {date:'2026-12-24',count:10,sum:42}, {date:'2026-12-23',count:5,sum:21},
      {date:'2026-12-22',count:10,sum:42}, {date:'2026-12-21',count:10,sum:41},
    ];
    const menus = days.map(vote => menu(vote.date));
    expect(getDentalWeeklyChampion(days, menus, '2026-12-24')?.menu.date).toBe('2026-12-22');
    expect(getDentalWeeklyChampion(days, menus, '2026-12-28')).toBeNull();
  });
});
