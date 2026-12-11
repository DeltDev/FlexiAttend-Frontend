import { describe, expect, it } from 'vitest';
import { router } from './router';

describe('router', () => {
  it('exposes a login route and one shell layout at /', () => {
    const routes = router.routes;
    expect(routes.map((r) => r.path)).toContain('/login');
    const shell = routes.find((r) => r.path === '/');
    expect(shell).toBeDefined();
    expect(shell?.children?.length).toBeGreaterThan(0);
  });

  it('registers every child path once', () => {
    const shell = router.routes.find((r) => r.path === '/');
    const paths = (shell?.children ?? []).map((r) => r.path ?? '(index)');
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths).toContain('history');
    expect(paths).toContain('tracker');
    expect(paths).toContain('monitoring');
    expect(paths).toContain('monitoring/:id');
    expect(paths).toContain('employees');
    expect(paths).toContain('employees/new');
    expect(paths).toContain('employees/:id');
    expect(paths).toContain('employees/:id/edit');
    expect(paths).toContain('forbidden');
    expect(paths).toContain('*');
  });
});
