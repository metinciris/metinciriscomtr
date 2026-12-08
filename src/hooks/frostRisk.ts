// Approximate frost risk for an uncovered, parked car, not a measured surface temperature.
export type FrostLevel = 'düşük' | 'orta' | 'yüksek';
export type FrostForecast = Record<string, FrostLevel>;
export type FrostWarning = { period: 'Sabah' | 'Yarın sabah'; level: FrostLevel };
type HourlyWeather = {
    time?: string[];
    temperature_2m?: (number | null)[];
    dew_point_2m?: (number | null)[];
    cloud_cover?: (number | null)[];
    wind_speed_10m?: (number | null)[];
    precipitation?: (number | null)[];
};

const finite = (value: unknown): value is number =>
    typeof value === 'number' && Number.isFinite(value);

export function buildFrostForecast(hourly?: HourlyWeather): FrostForecast {
    const mornings = new Map<string, Map<number, { temp: number; margin: number }>>();
    const result: FrostForecast = {};
    for (const [i, time] of (hourly?.time ?? []).entries()) {
        const match = /^(\d{4}-\d{2}-\d{2})T(0[0-8]):00$/.exec(time);
        if (!match) continue;
        const temp = hourly?.temperature_2m?.[i];
        const dew = hourly?.dew_point_2m?.[i];
        const cloud = hourly?.cloud_cover?.[i];
        const wind = hourly?.wind_speed_10m?.[i];
        const precip = hourly?.precipitation?.[i];
        if (!finite(temp) || !finite(dew) || !finite(cloud) ||
            !finite(wind) || !finite(precip)) continue;
        // Heuristic nocturnal radiative cooling: clear, calm skies cool glass more.
        const glass = temp - 4 * (1 - Math.max(0, Math.min(100, cloud)) / 100) /
            (1 + Math.max(0, wind) / 10);
        const d = Math.min(temp, dew);
        // Convert dew point over water to frost point over ice.
        const gamma = 17.62 * d / (243.12 + d);
        const frostPoint = 272.62 * gamma / (22.46 - gamma);
        const wet = [i, i - 1, i - 2].some(j => {
            const p = hourly?.precipitation?.[j];
            return finite(p) && p > 0;
        });
        const threshold = wet ? 0 : Math.min(0, frostPoint);
        const margin = threshold - glass;
        const date = match[1];
        const hours = mornings.get(date) ?? new Map<number, { temp: number; margin: number }>();
        hours.set(Number(match[2]), { temp, margin });
        mornings.set(date, hours);
    }
    for (const [date, hours] of mornings) {
        // Require the full 00:00–08:00 window; unknown is not "low".
        if (hours.size !== 9) continue;
        const cold = [...hours.values()].filter(h => h.temp < 3);
        if (!cold.length) continue;
        const strong = cold.filter(h => h.margin >= 0.5).length;
        const highest = Math.max(...cold.map(h => h.margin));
        result[date] = strong >= 2 || highest >= 2 ? 'yüksek' :
            highest >= -1 ? 'orta' : 'düşük';
    }
    return result;
}

export function getFrostWarning(forecast: FrostForecast | undefined, now: number): FrostWarning | null {
    if (!forecast) return null;
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit',
        day: '2-digit', hour: '2-digit', hourCycle: 'h23',
    }).formatToParts(now);
    const part = (type: string) => parts.find(p => p.type === type)?.value;
    const tomorrow = Number(part('hour')) >= 12;
    const date = new Date(`${part('year')}-${part('month')}-${part('day')}T00:00:00Z`);
    if (tomorrow) date.setUTCDate(date.getUTCDate() + 1);
    const level = forecast[date.toISOString().slice(0, 10)];
    return level ? { period: tomorrow ? 'Yarın sabah' : 'Sabah', level } : null;
}
