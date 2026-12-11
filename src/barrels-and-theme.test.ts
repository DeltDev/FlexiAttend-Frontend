import { describe, expect, it } from 'vitest';
import * as api from './api';
import * as components from './components';
import { theme } from './theme';

describe('api barrel', () => {
  it('re-exports the auth and employees namespaces', () => {
    expect(typeof api.authApi.login).toBe('function');
    expect(typeof api.authApi.me).toBe('function');
    expect(typeof api.employeesApi.list).toBe('function');
    expect(typeof api.employeesApi.positions).toBe('function');
    expect(api.ApiError).toBeDefined();
    expect(typeof api.toApiError).toBe('function');
  });
});

describe('components barrel', () => {
  it('re-exports the shared components', () => {
    expect(components.DataTable).toBeDefined();
    expect(components.PageHeader).toBeDefined();
    expect(components.StatusBadge).toBeDefined();
    expect(components.ConfirmDialog).toBeDefined();
  });
});

describe('theme', () => {
  it('defines the present, late and absent colours', () => {
    const colors = (theme as unknown as { colors?: Record<string, string[]> }).colors ?? {};
    expect(Array.isArray(colors.present)).toBe(true);
    expect(Array.isArray(colors.late)).toBe(true);
    expect(Array.isArray(colors.absent)).toBe(true);
  });
});
