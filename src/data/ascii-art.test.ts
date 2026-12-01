import { describe, expect, it } from 'vitest';
import {
  ASCII_ART,
  ASCII_CATEGORIES,
  ASCII_MAX_WIDTH,
  artByCategory,
  findArt,
  isAsciiCategory,
} from './ascii-art';

describe('ascii catalogue', () => {
  it('has unique lowercase names', () => {
    const names = ASCII_ART.map((a) => a.name);
    expect(new Set(names).size).toBe(names.length);
    for (const n of names) expect(n).toBe(n.toLowerCase());
  });

  it('has non-empty art in a known category', () => {
    for (const art of ASCII_ART) {
      expect(art.lines.length, art.name).toBeGreaterThan(0);
      expect(art.lines.some((l) => l.trim() !== ''), art.name).toBe(true);
      expect(ASCII_CATEGORIES).toContain(art.category);
    }
  });

  it('keeps every line within the width limit', () => {
    for (const art of ASCII_ART) {
      for (const line of art.lines) {
        expect(line.length, `${art.name}: ${line}`).toBeLessThanOrEqual(ASCII_MAX_WIDTH);
      }
    }
  });

  it('covers every category and the employers', () => {
    for (const c of ASCII_CATEGORIES) expect(artByCategory(c).length).toBeGreaterThan(0);
    expect(findArt('modelcode')).toBeDefined();
    expect(findArt('notivize')).toBeDefined();
  });

  it('looks up names case-insensitively and validates categories', () => {
    expect(findArt('DOCKER')?.name).toBe('docker');
    expect(findArt('nope')).toBeUndefined();
    expect(isAsciiCategory('devops')).toBe(true);
    expect(isAsciiCategory('docker')).toBe(false);
  });
});
