import { beforeEach, describe, expect, it, vi } from 'vitest';
import { http } from './client';

const api = vi.hoisted(() => ({ post: vi.fn(), get: vi.fn() }));
vi.mock('./client', () => ({ http: api, TOKEN_KEY: 'flexi.token', USER_KEY: 'flexi.user' }));

import { login, logout, me, toSessionUser } from './auth';

beforeEach(() => {
  vi.clearAllMocks();
});

describe('login', () => {
  it('posts the identifier and password to /auth/login and returns the body', async () => {
    api.post.mockResolvedValue({ data: { accessToken: 'jwt' } });

    await expect(login('budi@dexa.co.id', 'Rahasia#2026')).resolves.toEqual({ accessToken: 'jwt' });
    expect(api.post).toHaveBeenCalledWith('/auth/login', {
      identifier: 'budi@dexa.co.id',
      password: 'Rahasia#2026',
    });
  });
});

describe('me', () => {
  it('gets /auth/me and returns the body', async () => {
    api.get.mockResolvedValue({ data: { id: 'u1' } });

    await expect(me()).resolves.toEqual({ id: 'u1' });
    expect(api.get).toHaveBeenCalledWith('/auth/me');
  });
});

describe('toSessionUser', () => {
  const profile = {
    id: 'u1',
    email: 'budi@dexa.co.id',
    role: 'EMPLOYEE' as const,
    isActive: true,
    createdAt: '2024-02-28T02:10:00.000Z',
    employee: {
      id: 'e1',
      fullName: 'Budi Santoso',
      position: { id: 'p1', code: 'IT-DEV', name: 'Backend Developer' },
      employmentStatus: 'ACTIVE' as const,
      phone: null,
      joinedAt: '2024-03-01',
    },
  };

  it('maps the /auth/me profile to the login shape', () => {
    expect(toSessionUser(profile)).toEqual({
      id: 'u1',
      email: 'budi@dexa.co.id',
      role: 'EMPLOYEE',
      employeeId: 'e1',
      fullName: 'Budi Santoso',
    });
  });

  it('uses null employee fields for an HRD admin without an employee row', () => {
    expect(toSessionUser({ ...profile, role: 'HRD_ADMIN' as const, employee: null })).toEqual({
      id: 'u1',
      email: 'budi@dexa.co.id',
      role: 'HRD_ADMIN',
      employeeId: null,
      fullName: null,
    });
  });
});

describe('logout', () => {
  it('posts to /auth/logout', async () => {
    api.post.mockResolvedValue({ data: undefined });

    await expect(logout()).resolves.toBeUndefined();
    expect(api.post).toHaveBeenCalledWith('/auth/logout');
  });
});
