import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantineProvider } from '@mantine/core';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import EmployeeListPage from './EmployeeListPage';
import { ApiError } from '../../api/errors';

const api = vi.hoisted(() => ({ list: vi.fn(), positions: vi.fn() }));
vi.mock('../../api', async () => {
  const errors = await import('../../api/errors');
  return {
    employeesApi: api,
    authApi: { login: vi.fn(), me: vi.fn(), logout: vi.fn(), toSessionUser: vi.fn() },
    ApiError: errors.ApiError,
    toApiError: errors.toApiError,
  };
});

const rows = [
  {
    id: 'e1',
    email: 'budi@dexa.co.id',
    fullName: 'Budi Santoso',
    position: { id: 'p1', code: 'IT-DEV', name: 'Backend Developer' },
    phone: null,
    joinedAt: '2024-03-01',
    employmentStatus: 'ACTIVE' as const,
    isActive: true,
    createdAt: '2024-03-01T02:10:00.000Z',
    updatedAt: '2024-03-01T02:10:00.000Z',
  },
  {
    id: 'e2',
    email: 'nadia@dexa.co.id',
    fullName: 'Nadia Putri',
    position: null,
    phone: null,
    joinedAt: '2024-04-01',
    employmentStatus: 'INACTIVE' as const,
    isActive: false,
    createdAt: '2024-04-01T02:10:00.000Z',
    updatedAt: '2024-04-01T02:10:00.000Z',
  },
];

function page(data: unknown[] = rows, total = rows.length) {
  return { data, meta: { page: 1, limit: 20, total, totalPages: 1 } };
}

function renderList(path = '/employees') {
  return render(
    <MantineProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/employees" element={<EmployeeListPage />} />
          <Route path="/employees/:id" element={<div>employee detail</div>} />
          <Route path="/employees/new" element={<div>employee create</div>} />
        </Routes>
      </MemoryRouter>
    </MantineProvider>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  api.positions.mockResolvedValue([{ id: 'p1', code: 'IT-DEV', name: 'Backend Developer' }]);
  api.list.mockResolvedValue(page());
});

describe('EmployeeListPage (US-3.1)', () => {
  it('loads the list with the default query and draws the rows', async () => {
    renderList();

    expect(await screen.findByText('Budi Santoso')).toBeInTheDocument();
    expect(screen.getByText('Nadia Putri')).toBeInTheDocument();
    expect(screen.getByText('budi@dexa.co.id')).toBeInTheDocument();
    expect(screen.getAllByText('Backend Developer').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Aktif').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Nonaktif').length).toBeGreaterThan(0);
    expect(api.list).toHaveBeenCalledWith({
      search: undefined,
      positionId: undefined,
      status: undefined,
      page: 1,
      limit: 20,
      sort: 'fullName',
      order: 'asc',
    });
    expect(api.positions).toHaveBeenCalledTimes(1);
  });

  it('links each name to its detail page', async () => {
    renderList();
    expect(await screen.findByRole('link', { name: 'Budi Santoso' })).toHaveAttribute(
      'href',
      '/employees/e1',
    );
  });

  it('shows the add-employee button', async () => {
    renderList();
    expect(await screen.findByRole('link', { name: /Tambah karyawan/ })).toHaveAttribute(
      'href',
      '/employees/new',
    );
  });

  it('shows the empty message for an empty result aged with the filter text', async () => {
    api.list.mockResolvedValue(page([], 0));
    renderList('/employees?q=zzz');

    expect(
      await screen.findByText('Tidak ada karyawan yang cocok dengan filter ini.'),
    ).toBeInTheDocument();
    expect(screen.getByText(/Hapus filter/)).toBeInTheDocument();
  });

  it('shows the server error sentence when the list fails', async () => {
    api.list.mockRejectedValue(new ApiError(500, ['Server sibuk']));
    renderList();

    expect(await screen.findByText('Server sibuk')).toBeInTheDocument();
  });

  it('reads the query from the URL on load', async () => {
    renderList('/employees?q=budi&status=ACTIVE&page=2');

    await screen.findByText('Budi Santoso');
    expect(api.list).toHaveBeenCalledWith(
      expect.objectContaining({ search: 'budi', status: 'ACTIVE', page: 2 }),
    );
  });

  it('debounces typed search into the URL and the next request', async () => {
    renderList();
    await screen.findByText('Budi Santoso');
    api.list.mockClear();
    api.list.mockResolvedValue(page());

    await userEvent.type(screen.getByLabelText(/^Cari/), 'nadia');

    await waitFor(
      () => {
        expect(api.list).toHaveBeenCalledWith(expect.objectContaining({ search: 'nadia', page: 1 }));
      },
      { timeout: 3000 },
    );
  });
});
