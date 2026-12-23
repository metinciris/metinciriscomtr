import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { Home } from './Home';
import { readFileSync } from 'node:fs';
const css = readFileSync(new URL('./Home.css', import.meta.url), 'utf8');

vi.mock('../hooks/useWeather', () => ({
  useWeather: () => ({temp: 10, icon: '🌤️', variant: 'day', frostWarning: null}),
}));
vi.mock('../hooks/useRecentPages', () => ({
  useRecentPages: () => ({recentPages: []}),
}));

describe('homepage gallery tile', () => {
  it('retains exactly one real gallery anchor with professional copy and an aria-hidden decoration', () => {
    const html = renderToStaticMarkup(<Home onNavigate={() => undefined} />);
    const anchors = html.match(/<a\b[^>]*href="\/galeri\/"[^>]*>[\s\S]*?<\/a>/g) ?? [];
    expect(anchors).toHaveLength(1);
    expect(anchors[0]).toContain('Sanal Mikroskop Galerisi');
    expect(anchors[0]).toContain('Dijital preparatlar ve vaka turu');
    expect(anchors[0]).toMatch(/class="home-gallery-nautical" aria-hidden="true"/);
    expect(anchors[0]).toContain('tile-edu-galeri');
  });
  it('only animates the ship on hover/focus when reduced motion is not requested', () => {
    expect(css).toMatch(/@media \(prefers-reduced-motion: no-preference\)\s*\{\s*\.tile-edu-galeri:hover \.home-gallery-nautical svg,\s*\.tile-edu-galeri:focus-visible \.home-gallery-nautical svg\s*\{\s*animation: home-gallery-ship-sway/);
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.metro-tile \*[\s\S]*?animation: none !important/);
  });
});
