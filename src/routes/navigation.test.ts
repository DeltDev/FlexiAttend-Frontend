import { describe, expect, it } from 'vitest';
import { NAV, HOME } from './navigation';

describe('role navigation (US-2.2)', () => {
  it('gives the employee exactly three items and no HRD page', () => {
    const paths = NAV.EMPLOYEE.map((i) => i.to);
    expect(paths).toEqual(['/', '/history', '/tracker']);
    expect(paths).not.toContain('/monitoring');
    expect(paths).not.toContain('/employees');
  });

  it('gives HRD exactly three items and no employee-only page', () => {
    const paths = NAV.HRD_ADMIN.map((i) => i.to);
    expect(paths).toEqual(['/monitoring', '/employees', '/tracker']);
    expect(paths).not.toContain('/history');
  });

  it('labels every item and marks only the root link as an exact match', () => {
    for (const item of [...NAV.EMPLOYEE, ...NAV.HRD_ADMIN]) {
      expect(item.label.length).toBeGreaterThan(0);
      expect(item.to.startsWith('/')).toBe(true);
    }
    expect(NAV.EMPLOYEE.find((i) => i.to === '/')?.end).toBe(true);
  });

  it('sends each role to its own home after login', () => {
    expect(HOME.EMPLOYEE).toBe('/');
    expect(HOME.HRD_ADMIN).toBe('/monitoring');
  });

  it('never links to a route that does not exist', () => {
    const forbidden = ['/register', '/forgot-password', '/settings', '/attendance'];
    const all = [...NAV.EMPLOYEE, ...NAV.HRD_ADMIN].map((i) => i.to);
    for (const path of forbidden) expect(all).not.toContain(path);
  });
});
