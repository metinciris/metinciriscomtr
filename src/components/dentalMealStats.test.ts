import { describe, expect, it } from 'vitest';
import { calculateDentalVoteStats, parseDentalVoteSummary } from './dentalMealStats';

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
