import { describe, expect, it } from 'vitest';
import { bytes, duration, initials } from './format';

describe('duration', () => {
  it('shows -- for null', () => {
    expect(duration(null)).toBe('--');
  });

  it('shows minutes only below one hour', () => {
    expect(duration(0)).toBe('0m');
    expect(duration(45)).toBe('45m');
    expect(duration(59)).toBe('59m');
  });

  it('shows hours and padded minutes from one hour', () => {
    expect(duration(60)).toBe('1h 00m');
    expect(duration(65)).toBe('1h 05m');
    expect(duration(510)).toBe('8h 30m');
  });
});

describe('initials', () => {
  it('takes the first letters of the first two words, upper-cased', () => {
    expect(initials('Budi Santoso')).toBe('BS');
    expect(initials('budi santoso')).toBe('BS');
  });

  it('takes one letter for a one-word name', () => {
    expect(initials('Budi')).toBe('B');
  });

  it('ignores extra words and extra spaces', () => {
    expect(initials('  Budi   Santoso  Putra ')).toBe('BS');
  });

  it('returns an empty string for a blank name', () => {
    expect(initials('')).toBe('');
    expect(initials('   ')).toBe('');
  });
});

describe('bytes', () => {
  it('shows KB at and below 1 MB', () => {
    expect(bytes(0)).toBe('0 KB');
    expect(bytes(1024)).toBe('1 KB');
    expect(bytes(153600)).toBe('150 KB');
    expect(bytes(1_048_576)).toBe('1024 KB');
  });

  it('shows MB above 1 MB with one decimal', () => {
    expect(bytes(1_048_577)).toBe('1.0 MB');
    expect(bytes(2_621_440)).toBe('2.5 MB');
  });
});
