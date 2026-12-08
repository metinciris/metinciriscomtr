import { describe, expect, it } from 'vitest';
import { buildFrostForecast, getFrostWarning } from './frostRisk';

function morning(temp: number, dew: number, cloud = 0, wind = 0, rain = 0) {
    return {
        time: Array.from({ length: 9 }, (_, i) => `2026-12-09T0${i}:00`),
        temperature_2m: Array(9).fill(temp),
        dew_point_2m: Array(9).fill(dew),
        cloud_cover: Array(9).fill(cloud),
        wind_speed_10m: Array(9).fill(wind),
        precipitation: Array(9).fill(rain),
    };
}

describe('parked car frost warning', () => {
    it('does not show a warning at or above 3°C', () => {
        expect(buildFrostForecast(morning(3, 3))).toEqual({});
    });
    it('detects clear humid nights even above freezing', () => {
        expect(buildFrostForecast(morning(1, 0))['2026-12-09']).toBe('yüksek');
    });
    it('does not equate dry subzero air with high frost risk', () => {
        expect(buildFrostForecast(morning(-4, -12, 10, 3))['2026-12-09']).toBe('düşük');
    });
    it('allows borderline conditions and wet freezing', () => {
        expect(buildFrostForecast(morning(1, 0, 75))['2026-12-09']).toBe('orta');
        expect(buildFrostForecast(morning(-2, -12, 100, 20, 1))['2026-12-09']).toBe('yüksek');
    });
    it('does not classify incomplete data as low risk', () => {
        const hourly = morning(-2, -3);
        hourly.dew_point_2m[3] = null;
        expect(buildFrostForecast(hourly)).toEqual({});
        expect(buildFrostForecast()).toEqual({});
    });
    it('switches at noon in Isparta, independent of browser timezone', () => {
        const forecast = buildFrostForecast(morning(1, 0));
        expect(getFrostWarning(forecast, Date.parse('2026-12-08T08:59:00Z'))).toBeNull();
        expect(getFrostWarning(forecast, Date.parse('2026-12-08T09:00:00Z'))).toEqual({ period: 'Yarın sabah', level: 'yüksek' });
        expect(getFrostWarning(forecast, Date.parse('2026-12-08T21:00:00Z'))).toEqual({ period: 'Sabah', level: 'yüksek' });
        expect(getFrostWarning(forecast, Date.parse('2026-12-09T09:00:00Z'))).toBeNull();
    });
    it('handles month/year boundaries', () => {
        expect(getFrostWarning({ '2027-01-01': 'orta' }, Date.parse('2026-12-31T09:00:00Z')))
            .toEqual({ period: 'Yarın sabah', level: 'orta' });
    });
});
