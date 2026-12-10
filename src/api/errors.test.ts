import { describe, expect, it } from 'vitest';
import { ApiError, toApiError } from './errors';

describe('toApiError', () => {
  it('keeps the whole message array and the path from the envelope', () => {
    const err = toApiError({
      response: {
        status: 400,
        data: {
          statusCode: 400,
          error: 'Bad Request',
          message: ['identifier harus diisi', 'password minimal 8 karakter'],
          path: '/api/auth/login',
        },
      },
    });
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(400);
    expect(err.messages).toEqual(['identifier harus diisi', 'password minimal 8 karakter']);
    expect(err.path).toBe('/api/auth/login');
    // the toast shows the first sentence
    expect(err.message).toBe('identifier harus diisi');
  });

  it('wraps a single string message in an array', () => {
    const err = toApiError({ response: { status: 500, data: { message: 'boom' } } });
    expect(err.messages).toEqual(['boom']);
  });

  it('uses the Indonesian offline sentence when no response arrived', () => {
    const err = toApiError(new Error('Network Error'));
    expect(err.status).toBe(0);
    expect(err.messages).toEqual(['Tidak dapat menghubungi server']);
  });

  it('falls back to the error text for a response without a message', () => {
    const err = toApiError({ response: { status: 502, data: {} }, message: 'Bad gateway' });
    expect(err.status).toBe(502);
    expect(err.messages).toEqual(['Bad gateway']);
  });

  it('passes an ApiError through unchanged', () => {
    const original = new ApiError(429, ['Terlalu banyak percobaan login. Coba lagi dalam 15 menit.']);
    expect(toApiError(original)).toBe(original);
  });

  it('never returns an empty message list', () => {
    const err = toApiError({});
    expect(err.messages.length).toBeGreaterThan(0);
  });
});
