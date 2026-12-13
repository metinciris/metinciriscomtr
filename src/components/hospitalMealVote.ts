export type MealType = 'lunch' | 'dinner';

export const VOTE_WAIT_SECONDS = 15 * 60;
export const HOSPITAL_FORM_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLScvF8JCIgtw85kHqVgyGCKqr66HufEP9h6QFzLxFrs-N4E78A';
export const HOSPITAL_FORM_FIELDS = { lunch: 'entry.29138823', dinner: 'entry.1125083662' };
export const HOSPITAL_VOTE_KEYS = { lunch: 'votedTimestampOgle', dinner: 'votedTimestampAksam' };

export const validScore = (value: number) => Number.isInteger(value) && value >= 1 && value <= 5;

export function remainingVoteSeconds(timestamp: number, nowSeconds: number): number {
  if (!Number.isSafeInteger(timestamp) || timestamp <= 0 || timestamp > nowSeconds) return 0;
  return Math.max(0, timestamp + VOTE_WAIT_SECONDS - nowSeconds);
}

export function getHospitalVoteFallback(meal: MealType, score: number) {
  return `${HOSPITAL_FORM_URL}/viewform?${new URLSearchParams({
    usp: 'pp_url',
    [HOSPITAL_FORM_FIELDS[meal]]: String(score),
  })}`;
}

export async function sendHospitalVote(meal: MealType, score: number) {
  if (!validScore(score)) throw new RangeError('Puan 1–5 arasında olmalı.');
  const body = new URLSearchParams({
    [HOSPITAL_FORM_FIELDS[meal]]: String(score),
    [`${HOSPITAL_FORM_FIELDS.lunch}_sentinel`]: '',
    [`${HOSPITAL_FORM_FIELDS.dinner}_sentinel`]: '',
    fvv: '1',
    pageHistory: '0',
    submissionTimestamp: '-1',
  });
  // Google Forms does not expose its cross-origin receipt. An opaque response
  // means the request was sent, not that the spreadsheet has counted it.
  const response = await fetch(`${HOSPITAL_FORM_URL}/formResponse`, {
    method: 'POST',
    body,
    mode: 'no-cors',
    credentials: 'omit',
    keepalive: true,
  });
  if (response.type !== 'opaque' && !response.ok) throw new Error('Oy gönderilemedi.');
}
