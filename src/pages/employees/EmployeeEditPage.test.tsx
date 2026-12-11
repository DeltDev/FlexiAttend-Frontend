import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.setConfig({ testTimeout: 30_000 });
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantineProvider } from '@mantine/core';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import EmployeeEditPage from './EmployeeEditPage';
import { ConfirmDialog } from '../../components';
import { ApiError } from '../../api/errors';

const api = vi.hoisted(() => ({ positions: vi.fn(), detail: vi.fn(), update: vi.fn(), deactivate: vi.fn() }));
vi.mock('../../api', async () => {
  const errors = await import('../../api/errors');
  return {
    employeesApi: api,
    authApi: { login: vi.fn(), me: vi.fn(), logout: vi.fn(), toSessionUser: vi.fn() },
    ApiError: errors.ApiError,
    toApiError: errors.toApiError,
  };
});

const employee = {
  id: 'e9',
  email: 'nadia.putri@dexa.co.id',
  fullName: 'Nadia Putri',
  position: { id: 'p1', code: 'IT-DEV', name: 'Backend Developer' },
  phone: '081234567890',
  joinedAt: '2026-01-06',
  employmentStatus: 'ACTIVE' as const,
  isActive: true,
  createdAt: '2026-01-06T00:00:00.000Z',
  updatedAt: '2026-01-06T00:00:00.000Z',
  summary: { from: '2026-12-01', to: '2026-12-31', present: 0, late: 0, checkedOut: 0, totalRecords: 0 },
};

function renderPage() {
  return render(
    <MantineProvider>
      <MemoryRouter initialEntries={['/employees/e9/edit']}>
        <Routes>
          <Route path="/employees/:id/edit" element={<EmployeeEditPage />} />
          <Route path="/employees/:id" element={<div>employee detail</div>} />
          <Route path="/employees" element={<div>employee list</div>} />
        </Routes>
      </MemoryRouter>
    </MantineProvider>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  api.positions.mockResolvedValue([{ id: 'p1', code: 'IT-DEV', name: 'Backend Developer' }]);
  api.detail.mockResolvedValue(employee);
  api.update.mockResolvedValue(employee);
  api.deactivate.mockResolvedValue(undefined);
});

describe('EmployeeEditPage', () => {
  it('loads the employee into the form', async () => {
    renderPage();

    expect(await screen.findByDisplayValue('Nadia Putri')).toBeInTheDocument();
    expect(screen.getByDisplayValue('nadia.putri@dexa.co.id')).toBeInTheDocument();
    expect(api.detail).toHaveBeenCalledWith('e9');
  });

  it('sends only the changed fields and goes to the detail page', async () => {
    renderPage();
    await screen.findByDisplayValue('Nadia Putri');

    await userEvent.clear(screen.getByLabelText(/^Nama lengkap/));
    await userEvent.type(screen.getByLabelText(/^Nama lengkap/), 'Nadia Baru');
    await userEvent.click(screen.getByRole('button', { name: 'Simpan perubahan' }));

    await waitFor(() =>
      expect(api.update).toHaveBeenCalledWith('e9', {
        fullName: 'Nadia Baru',
        email: undefined,
        positionId: undefined,
        phone: undefined,
        joinedAt: undefined,
        employmentStatus: undefined,
      }),
    );
    expect(await screen.findByText('employee detail')).toBeInTheDocument();
  });

  it('shows the server sentence and stays on the form on a 400', async () => {
    api.update.mockRejectedValue(new ApiError(400, ['Email sudah terdaftar']));
    renderPage();
    await screen.findByDisplayValue('Nadia Putri');

    await userEvent.type(screen.getByLabelText(/^Email/), ' ');
    await userEvent.click(screen.getByRole('button', { name: 'Simpan perubahan' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Email sudah terdaftar');
  });

  it('shows the load error for an unknown employee', async () => {
    api.detail.mockRejectedValue(new ApiError(404, ['Karyawan tidak ditemukan']));
    renderPage();

    expect(await screen.findByText('Karyawan tidak ditemukan')).toBeInTheDocument();
  });

  it('asks for confirmation before it deactivates, then goes to the list', async () => {
    renderPage();
    await screen.findByDisplayValue('Nadia Putri');

    await userEvent.click(screen.getByRole('button', { name: 'Nonaktifkan karyawan' }));
    expect(await screen.findByText('Nonaktifkan karyawan?')).toBeInTheDocument();
    expect(api.deactivate).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Nonaktifkan' }));
    await waitFor(() => expect(api.deactivate).toHaveBeenCalledWith('e9'));
    expect(await screen.findByText('employee list')).toBeInTheDocument();
  });

  it('does not deactivate when the dialog is cancelled', async () => {
    renderPage();
    await screen.findByDisplayValue('Nadia Putri');

    await userEvent.click(screen.getByRole('button', { name: 'Nonaktifkan karyawan' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Batal' }));

    expect(api.deactivate).not.toHaveBeenCalled();
  });
});

describe('ConfirmDialog', () => {
  it('calls onConfirm and onClose', async () => {
    const onConfirm = vi.fn();
    const onClose = vi.fn();
    render(
      <MantineProvider>
        <ConfirmDialog
          opened
          title="Yakin?"
          description="Tindakan ini tidak dapat dibatalkan."
          confirmLabel="Hapus"
          onConfirm={onConfirm}
          onClose={onClose}
        />
      </MantineProvider>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Hapus' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('button', { name: 'Batal' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
