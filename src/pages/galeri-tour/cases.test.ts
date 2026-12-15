import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import tour from './cases.json';

describe('Sanal Mikroskop Galerisi vaka turu', () => {
  it('uses 25 distinct archived slides and local thumbnails', () => {
    expect(tour.cases).toHaveLength(25);
    expect(new Set(tour.cases.map(c => c.id)).size).toBe(25);
    for (const c of tour.cases) {
      expect(c.id).toMatch(/^\d{3}$/);
      expect(c.img).toBe(`/galeri-turu/${c.id}.webp`);
      expect(existsSync(`public${c.img}`)).toBe(true);
      expect(new Set(c.options).size).toBe(3);
      expect(c.options[c.correct]).toBeTruthy();
    }
  });

  it('ends the hidden skill route on Profesör Adası', () => {
    expect(tour.cases.length / tour.ports.length).toBe(5);
    expect(tour.ports.map(port => port.icon)).toEqual(['mimari', 'hasar', 'kimlik', 'tumor', 'prof']);
    expect(tour.ports.at(-1)?.name).toBe('Profesör Adası');
  });
});
