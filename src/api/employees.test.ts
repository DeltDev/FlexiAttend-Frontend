import { beforeEach, describe, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() }));
vi.mock('./client', () => ({ http: api, TOKEN_KEY: 'flexi.token', USER_KEY: 'flexi.user' }));

import { create, deactivate, detail, list, positions, update } from './employees';

beforeEach(() => {
  vi.clearAllMocks();
});

describe('list', () => {
  it('gets /employees with the query as params', async () => {
    api.get.mockResolvedValue({ data: { data: [], meta: {} } });
    const query = { search: 'budi', page: 2, limit: 20, sort: 'fullName' as const, order: 'asc' as const };

    await expect(list(query)).resolves.toEqual({ data: [], meta: {} });
    expect(api.get).toHaveBeenCalledWith('/employees', { params: query });
  });
});

describe('positions', () => {
  it('gets /positions', async () => {
    api.get.mockResolvedValue({ data: [{ id: 'p1' }] });

    await expect(positions()).resolves.toEqual([{ id: 'p1' }]);
    expect(api.get).toHaveBeenCalledWith('/positions');
  });
});

describe('create', () => {
  it('posts the input to /employees', async () => {
    api.post.mockResolvedValue({ data: { temporaryPassword: 'x' } });
    const input = { fullName: 'Budi Santoso', email: 'budi@dexa.co.id', positionId: 'p1' };

    await expect(create(input)).resolves.toEqual({ temporaryPassword: 'x' });
    expect(api.post).toHaveBeenCalledWith('/employees', input);
  });
});

describe('detail', () => {
  it('gets /employees/:id with the optional range as params', async () => {
    api.get.mockResolvedValue({ data: { id: 'e1' } });

    await expect(detail('e1', { from: '2026-12-01', to: '2026-12-31' })).resolves.toEqual({ id: 'e1' });
    expect(api.get).toHaveBeenCalledWith('/employees/e1', {
      params: { from: '2026-12-01', to: '2026-12-31' },
    });
  });

  it('gets without a range when none is given', async () => {
    api.get.mockResolvedValue({ data: { id: 'e1' } });

    await detail('e1');

    expect(api.get).toHaveBeenCalledWith('/employees/e1', { params: undefined });
  });
});

describe('update', () => {
  it('puts the partial input to /employees/:id', async () => {
    api.put.mockResolvedValue({ data: { id: 'e1' } });

    await expect(update('e1', { fullName: 'Baru' })).resolves.toEqual({ id: 'e1' });
    expect(api.put).toHaveBeenCalledWith('/employees/e1', { fullName: 'Baru' });
  });
});

describe('deactivate', () => {
  it('deletes /employees/:id and returns nothing', async () => {
    api.delete.mockResolvedValue({ data: undefined });

    await expect(deactivate('e1')).resolves.toBeUndefined();
    expect(api.delete).toHaveBeenCalledWith('/employees/e1');
  });
});
