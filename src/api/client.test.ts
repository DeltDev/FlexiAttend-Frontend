import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TOKEN_KEY, USER_KEY, http } from './client';
import { ApiError } from './errors';

function handlerOf(interceptor: unknown, index = 0) {
  const list = (interceptor as { handlers: Array<Record<string, unknown>> }).handlers;
  return list[index];
}

beforeEach(() => {
  localStorage.clear();
  Object.defineProperty(window, 'location', {
    value: { ...window.location, pathname: '/', assign: vi.fn(), href: 'http://localhost/' },
    writable: true,
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('http request interceptor', () => {
  it('attaches the bearer token when one is stored', async () => {
    localStorage.setItem(TOKEN_KEY, 'jwt-123');
    const handler = handlerOf(http.interceptors.request);
    const config = { headers: {} as Record<string, string> };

    const result = await (handler.fulfilled as (c: unknown) => Promise<unknown>)(config);

    expect((result as { headers: Record<string, string> }).headers.Authorization).toBe(
      'Bearer jwt-123',
    );
  });

  it('leaves headers alone when no token is stored', async () => {
    const handler = handlerOf(http.interceptors.request);
    const config = { headers: {} as Record<string, string> };

    const result = await (handler.fulfilled as (c: unknown) => Promise<unknown>)(config);

    expect((result as { headers: Record<string, string> }).headers).not.toHaveProperty(
      'Authorization',
    );
  });
});

describe('http response interceptor', () => {
  it('passes a successful response through', async () => {
    const handler = handlerOf(http.interceptors.response);
    const response = { status: 200, data: { ok: true } };

    expect((handler.fulfilled as (r: unknown) => unknown)(response)).toBe(response);
  });

  it('clears the session and redirects to login on a 401 outside /login', async () => {
    localStorage.setItem(TOKEN_KEY, 'jwt');
    localStorage.setItem(USER_KEY, '{}');
    Object.defineProperty(window, 'location', { value: { ...window.location, pathname: '/employees', assign: vi.fn() }, writable: true });
    const handler = handlerOf(http.interceptors.response);

    await expect(
      (handler.rejected as (e: unknown) => Promise<unknown>)({
        response: { status: 401, data: { message: ['Sesi berakhir'] } },
      }),
    ).rejects.toBeInstanceOf(ApiError);

    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(localStorage.getItem(USER_KEY)).toBeNull();
    expect(location.assign).toHaveBeenCalledWith('/login?expired=1');
  });

  it('does not redirect from /login itself on a 401', async () => {
    Object.defineProperty(window, 'location', { value: { ...window.location, pathname: '/login', assign: vi.fn() }, writable: true });
    const handler = handlerOf(http.interceptors.response);

    await expect(
      (handler.rejected as (e: unknown) => Promise<unknown>)({
        response: { status: 401, data: { message: ['Email atau password salah'] } },
      }),
    ).rejects.toMatchObject({ status: 401 });

    expect(location.assign).not.toHaveBeenCalled();
  });

  it('rejects with an ApiError and keeps the session on a non-401 failure', async () => {
    localStorage.setItem(TOKEN_KEY, 'jwt');
    const handler = handlerOf(http.interceptors.response);

    await expect(
      (handler.rejected as (e: unknown) => Promise<unknown>)({
        response: { status: 500, data: { message: 'boom' } },
      }),
    ).rejects.toMatchObject({ status: 500, messages: ['boom'] });

    expect(localStorage.getItem(TOKEN_KEY)).toBe('jwt');
  });
});
