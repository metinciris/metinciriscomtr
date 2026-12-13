import { describe, expect, it } from 'vitest';
import { getHomeSlideQuestion, getHomeSlideWeek, HOME_SLIDE_QUESTIONS } from './homeSlideQuestions';

describe('weekly student slide questions', () => {
  it('has 52 distinct questions, with intentionally reused slides remaining separate cards', () => {
    expect(HOME_SLIDE_QUESTIONS).toHaveLength(52);
    expect(new Set(HOME_SLIDE_QUESTIONS.map(card => card.question)).size).toBe(52);
    expect(new Set(HOME_SLIDE_QUESTIONS.map(card => card.gallery)).size).toBe(50);
  });

  it('keeps the first case through Sunday night in Istanbul', () => {
    expect(getHomeSlideWeek(new Date('2026-12-13T14:49:00Z'))).toBe(0);
    expect(getHomeSlideWeek(new Date('2026-12-20T20:59:59Z'))).toBe(0);
    const nextMonday = getHomeSlideWeek(new Date('2026-12-20T21:00:00Z'));
    expect(nextMonday).toBe(1);
    expect(getHomeSlideQuestion(nextMonday).slideUrl).toBe('https://patolojipratik.github.io/gallery-025/');
  });

  it('shows each week once, including when the date crosses New Year, and loops only after week 52', () => {
    const first = Date.parse('2026-12-13T21:00:00Z');
    const weekMs = 7 * 24 * 60 * 60 * 1000;
    for (let week = 0; week <= 52; week++) {
      expect(getHomeSlideWeek(new Date(first + week * weekMs))).toBe(week % 52);
    }
  });

  it('only links to the teaching gallery and keeps the original first teaching field', () => {
    expect(getHomeSlideQuestion(0).imageUrl).toBe('https://patolojipratik.github.io/gallery-035/slide_files/12/1_2.jpeg');
    for (let week = 0; week < 52; week++) {
      const { slideUrl, imageUrl, gallery } = getHomeSlideQuestion(week);
      expect(slideUrl).toBe(`https://patolojipratik.github.io/gallery-${gallery}/`);
      expect(imageUrl).toMatch(/^https:\/\/patolojipratik\.github\.io\//);
    }
  });
});
