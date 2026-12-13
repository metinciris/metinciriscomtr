import { afterEach, describe, expect, it, vi } from 'vitest';
import { getHospitalVoteFallback, HOSPITAL_FORM_URL, remainingVoteSeconds, sendHospitalVote } from './hospitalMealVote';

afterEach(() => vi.unstubAllGlobals());

describe('hospital meal vote', () => {
  it.each([
    ['lunch', 4, 'entry.29138823', 'entry.1125083662'],
    ['dinner', 2, 'entry.1125083662', 'entry.29138823'],
  ] as const)('sends only the %s score with the existing form fields', async (meal, score, field, other) => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue({ type: 'opaque' } as Response);
    vi.stubGlobal('fetch', fetcher);
    await sendHospitalVote(meal, score);
    expect(fetcher).toHaveBeenCalledOnce();
    const [url, options] = fetcher.mock.calls[0];
    expect(url).toBe(`${HOSPITAL_FORM_URL}/formResponse`);
    expect(options).toMatchObject({ method: 'POST', mode: 'no-cors' });
    const body = options?.body as URLSearchParams;
    expect(body.get(field)).toBe(String(score));
    expect(body.has(other)).toBe(false);
    expect(new URL(getHospitalVoteFallback(meal, score)).searchParams.get(field)).toBe(String(score));
  });

  it('does not send invalid ratings', async () => {
    const fetcher = vi.fn();
    vi.stubGlobal('fetch', fetcher);
    for (const score of [0, 6, 1.5, NaN]) await expect(sendHospitalVote('lunch', score)).rejects.toThrow();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('propagates transport failures and visible rejection', async () => {
    const fetcher = vi.fn().mockRejectedValueOnce(new TypeError('network error')).mockResolvedValueOnce(new Response(null, { status: 403 }));
    vi.stubGlobal('fetch', fetcher);
    await expect(sendHospitalVote('lunch', 3)).rejects.toThrow('network error');
    await expect(sendHospitalVote('lunch', 3)).rejects.toThrow('Oy gönderilemedi');
  });

  it('preserves a 15-minute limit without locking on invalid stored dates', () => {
    expect(remainingVoteSeconds(1000, 1000)).toBe(900);
    expect(remainingVoteSeconds(1000, 1899)).toBe(1);
    expect(remainingVoteSeconds(1000, 1900)).toBe(0);
    expect(remainingVoteSeconds(1001, 1000)).toBe(0);
    expect(remainingVoteSeconds(NaN, 1000)).toBe(0);
  });
});
