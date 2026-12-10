import { describe, expect, it } from 'vitest';
import { jakartaDate, jakartaMonth, formatTime, formatDay, formatLongDate } from './date';
import { duration, initials, bytes } from './format';

describe('date helpers', () => {
  it('reads the Jakarta calendar date, not the UTC one', () => {
    // 2026-12-09T23:30Z is already 10 Dec 06:30 in Jakarta
    const at = new Date('2026-12-09T23:30:00Z');
    expect(jakartaDate(at)).toBe('2026-12-10');
    expect(jakartaMonth(at)).toBe('2026-12');
  });

  it('formats a missing instant as --:--', () => {
    expect(formatTime(null)).toBe('--:--');
  });

  it('formats an instant in Jakarta time (id-ID uses a dot)', () => {
    expect(formatTime('2026-12-10T02:17:00Z')).toBe('09.17');
  });

  it('formats a calendar date without shifting the day', () => {
    expect(formatDay('2026-12-10')).toContain('10');
    expect(formatLongDate('2026-12-10')).toContain('Thursday');
  });
});

describe('format helpers', () => {
  it('formats worked minutes', () => {
    expect(duration(null)).toBe('--');
    expect(duration(45)).toBe('45m');
    expect(duration(497)).toBe('8h 17m');
    expect(duration(480)).toBe('8h 00m');
  });

  it('builds initials from the first two words', () => {
    expect(initials('Budi Santoso')).toBe('BS');
    expect(initials('Siti')).toBe('S');
    expect(initials('   ')).toBe('');
  });

  it('formats a photo size', () => {
    expect(bytes(2048)).toBe('2 KB');
    expect(bytes(2 * 1_048_576)).toBe('2.0 MB');
  });
});
