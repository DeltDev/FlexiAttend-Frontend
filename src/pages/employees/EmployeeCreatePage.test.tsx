import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantineProvider } from '@mantine/core';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import EmployeeCreatePage from './EmployeeCreatePage';
import { ApiError } from '../../api/errors';

const api = vi.hoisted(() => ({ positions: vi.fn(), create: vi.fn() }));
vi.mock('../../api', async () => {
  const errors = await import('../../api/errors');
  return {
    employeesApi: api,
    authApi: { login: vi.fn(), me: vi.fn(), logout: vi.fn(), toSessionUser: vi.fn() },
    ApiError: errors.ApiError,
    toApiError: errors.toApiError,
  };
});

const created = {
  employee: {
    id: 'e9',
    email: 'nadia.putri@dexa.co.id',
    fullName: 'Nadia Putri',
    position: { id: 'p1', code: 'IT-DEV', name: 'Backend Developer' },
    phone: null,
    joinedAt: '2026-01-06',
    employmentStatus: 'ACTIVE' as const,
    isActive: true,
    createdAt: '2026-01-06T00:00:00.000Z',
    updatedAt: '2026-01-06T00:00:00.000Z',
  },
  user: { id: 'u9', email: 'nadia.putri@dexa.co.id', role: 'EMPLOYEE' as const },
  temporaryPassword: 'tK7#mQ2vXp9R',
};

function renderPage() {
  return render(
    <MantineProvider>
      <MemoryRouter initialEntries={['/employees/new']}>
        <Routes>
          <Route path="/employees/new" element={<EmployeeCreatePage />} />
          <Route path="/employees" element={<div>employee list</div>} />
        </Routes>
      </MemoryRouter>
    </MantineProvider>,
  );
}

async function pickPosition() {
  const user = userEvent.setup();
  await user.click(screen.getByPlaceholderText('Pilih posisi'));
  await user.click(await screen.findByText('Backend Developer'));
}

beforeEach(() => {
  vi.clearAllMocks();
  api.positions.mockResolvedValue([{ id: 'p1', code: 'IT-DEV', name: 'Backend Developer' }]);
  api.create.mockResolvedValue(created);
});

describe('EmployeeCreatePage', () => {
  it('loads the positions for the select', async () => {
    renderPage();
    await waitFor(() => expect(api.positions).toHaveBeenCalledTimes(1));
    expect(await screen.findByText('Tambah karyawan')).toBeInTheDocument();
  });

  it('shows each field message and sends no request when the form is empty', async () => {
    renderPage();
    await userEvent.click(screen.getByRole('button', { name: 'Simpan' }));

    expect(await screen.findByText('Nama minimal 2 karakter')).toBeInTheDocument();
    expect(screen.getByText('Format email tidak valid')).toBeInTheDocument();
    expect(screen.getByText('Posisi wajib dipilih')).toBeInTheDocument();
    expect(api.create).not.toHaveBeenCalled();
  });

  it('refuses a name shorter than two characters', async () => {
    renderPage();
    await userEvent.type(screen.getByLabelText(/^Nama lengkap/), 'N');
    await userEvent.click(screen.getByRole('button', { name: 'Simpan' }));

    expect(await screen.findByText('Nama minimal 2 karakter')).toBeInTheDocument();
    expect(api.create).not.toHaveBeenCalled();
  });

  it('sends the trimmed values and shows the temporary password once', async () => {
    renderPage();
    await userEvent.type(screen.getByLabelText(/^Nama lengkap/), '  Nadia Putri ');
    await userEvent.type(screen.getByLabelText(/^Email/), ' nadia.putri@dexa.co.id ');
    await pickPosition();
    await userEvent.click(screen.getByRole('button', { name: 'Simpan' }));

    await waitFor(() =>
      expect(api.create).toHaveBeenCalledWith({
        fullName: 'Nadia Putri',
        email: 'nadia.putri@dexa.co.id',
        positionId: 'p1',
        joinedAt: undefined,
        phone: undefined,
      }),
    );
    expect(await screen.findByText('tK7#mQ2vXp9R')).toBeInTheDocument();
    expect(screen.getByText(/hanya tampil sekali/)).toBeInTheDocument();
  });

  it('goes back to the list when the modal is closed', async () => {
    renderPage();
    await userEvent.type(screen.getByLabelText(/^Nama lengkap/), 'Nadia Putri');
    await userEvent.type(screen.getByLabelText(/^Email/), 'nadia.putri@dexa.co.id');
    await pickPosition();
    await userEvent.click(screen.getByRole('button', { name: 'Simpan' }));

    await screen.findByText('tK7#mQ2vXp9R');
    await userEvent.click(screen.getByRole('button', { name: 'Selesai' }));

    expect(await screen.findByText('employee list')).toBeInTheDocument();
  });

  it('shows the server sentence and keeps the form on a 400', async () => {
    api.create.mockRejectedValue(new ApiError(400, ['Email sudah terdaftar']));
    renderPage();
    await userEvent.type(screen.getByLabelText(/^Nama lengkap/), 'Nadia Putri');
    await userEvent.type(screen.getByLabelText(/^Email/), 'nadia.putri@dexa.co.id');
    await pickPosition();
    await userEvent.click(screen.getByRole('button', { name: 'Simpan' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Email sudah terdaftar');
    expect(screen.queryByText('tK7#mQ2vXp9R')).not.toBeInTheDocument();
  });

  it('still renders when the positions request fails', async () => {
    api.positions.mockRejectedValue(new ApiError(500, ['Server sibuk']));
    renderPage();

    expect(await screen.findByPlaceholderText('Pilih posisi')).toBeInTheDocument();
  });
});
