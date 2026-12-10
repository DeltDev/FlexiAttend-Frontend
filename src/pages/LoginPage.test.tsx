import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantineProvider } from '@mantine/core';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import LoginPage from './LoginPage';
import { AuthProvider } from '../auth/AuthContext';
import { ApiError } from '../api/errors';
import { TOKEN_KEY, USER_KEY } from '../api/client';
import type { Role } from '../api/types';

const api = vi.hoisted(() => ({
  login: vi.fn(),
  me: vi.fn(),
  logout: vi.fn(),
  toSessionUser: (profile: {
    id: string;
    email: string;
    role: Role;
    employee: { id: string; fullName: string } | null;
  }) => ({
    id: profile.id,
    email: profile.email,
    role: profile.role,
    employeeId: profile.employee?.id ?? null,
    fullName: profile.employee?.fullName ?? null,
  }),
}));
vi.mock('../api/auth', () => api);

function session(role: Role, email = 'budi@dexa.co.id') {
  return {
    accessToken: 'jwt',
    tokenType: 'Bearer' as const,
    expiresIn: 28800,
    user: {
      id: 'user-1',
      email,
      role,
      employeeId: role === 'EMPLOYEE' ? 'emp-1' : null,
      fullName: role === 'EMPLOYEE' ? 'Budi Santoso' : null,
    },
  };
}

function renderLogin(path = '/login') {
  return render(
    <MantineProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<div>today page</div>} />
            <Route path="/monitoring" element={<div>monitoring page</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </MantineProvider>,
  );
}

// Mantine adds a "*" inside the required label, so match by pattern.
const email = () => screen.getByLabelText(/^Email/);
const password = () => screen.getByLabelText(/^Password/);
const submit = () => screen.getByRole('button', { name: 'Sign in' });

beforeEach(() => {
  vi.clearAllMocks();
  api.logout.mockResolvedValue(undefined);
});

describe('LoginPage (US-2.1)', () => {
  it('shows both field messages and sends no request when the form is empty', async () => {
    renderLogin();
    await userEvent.click(submit());
    expect(await screen.findByText('Email wajib diisi')).toBeInTheDocument();
    expect(screen.getByText('Password minimal 8 karakter')).toBeInTheDocument();
    expect(api.login).not.toHaveBeenCalled();
  });

  it('rejects an identifier that is not an e-mail before the request', async () => {
    renderLogin();
    await userEvent.type(email(), 'budi');
    await userEvent.type(password(), 'Rahasia#2026');
    await userEvent.click(submit());
    expect(await screen.findByText('Format email tidak valid')).toBeInTheDocument();
    expect(api.login).not.toHaveBeenCalled();
  });

  it('rejects a short password before the request', async () => {
    renderLogin();
    await userEvent.type(email(), 'budi@dexa.co.id');
    await userEvent.type(password(), 'short');
    await userEvent.click(submit());
    expect(await screen.findByText('Password minimal 8 karakter')).toBeInTheDocument();
    expect(api.login).not.toHaveBeenCalled();
  });

  it('shows the server 401 sentence and stays on the page', async () => {
    api.login.mockRejectedValue(new ApiError(401, ['Email atau password salah']));
    renderLogin();
    await userEvent.type(email(), 'budi@dexa.co.id');
    await userEvent.type(password(), 'WrongPass#2026');
    await userEvent.click(submit());
    expect(await screen.findByText('Email atau password salah')).toBeInTheDocument();
    expect(screen.queryByText('today page')).not.toBeInTheDocument();
  });

  it('shows the 403 sentence for a deactivated account', async () => {
    api.login.mockRejectedValue(new ApiError(403, ['Akun Anda tidak aktif. Hubungi HRD.']));
    renderLogin();
    await userEvent.type(email(), 'budi@dexa.co.id');
    await userEvent.type(password(), 'Rahasia#2026');
    await userEvent.click(submit());
    expect(await screen.findByText('Akun Anda tidak aktif. Hubungi HRD.')).toBeInTheDocument();
  });

  it('shows the 429 sentence after too many failed attempts', async () => {
    api.login.mockRejectedValue(
      new ApiError(429, ['Terlalu banyak percobaan login. Coba lagi dalam 15 menit.']),
    );
    renderLogin();
    await userEvent.type(email(), 'budi@dexa.co.id');
    await userEvent.type(password(), 'Rahasia#2026');
    await userEvent.click(submit());
    expect(
      await screen.findByText('Terlalu banyak percobaan login. Coba lagi dalam 15 menit.'),
    ).toBeInTheDocument();
  });

  it('sends the identifier trimmed and lowercased', async () => {
    api.login.mockResolvedValue(session('EMPLOYEE'));
    renderLogin();
    await userEvent.type(email(), '  Budi@Dexa.co.id ');
    await userEvent.type(password(), 'Rahasia#2026');
    await userEvent.click(submit());
    await waitFor(() => expect(api.login).toHaveBeenCalledWith('budi@dexa.co.id', 'Rahasia#2026'));
  });

  it('lands an employee on Today', async () => {
    api.login.mockResolvedValue(session('EMPLOYEE'));
    renderLogin();
    await userEvent.type(email(), 'budi@dexa.co.id');
    await userEvent.type(password(), 'Rahasia#2026');
    await userEvent.click(submit());
    expect(await screen.findByText('today page')).toBeInTheDocument();
  });

  it('lands an HRD admin on Monitoring', async () => {
    api.login.mockResolvedValue(session('HRD_ADMIN', 'hrd@dexa.co.id'));
    renderLogin();
    await userEvent.type(email(), 'hrd@dexa.co.id');
    await userEvent.type(password(), 'Rahasia#2026');
    await userEvent.click(submit());
    expect(await screen.findByText('monitoring page')).toBeInTheDocument();
  });

  it('shows the expired-session note for /login?expired=1', async () => {
    renderLogin('/login?expired=1');
    expect(await screen.findByText('Sesi Anda berakhir. Silakan login lagi.')).toBeInTheDocument();
  });

  it('skips the form when a session already exists', async () => {
    localStorage.setItem(TOKEN_KEY, 'jwt');
    localStorage.setItem(
      USER_KEY,
      JSON.stringify({ id: 'u', email: 'hrd@dexa.co.id', role: 'HRD_ADMIN', employeeId: null, fullName: null }),
    );
    api.me.mockResolvedValue({
      id: 'u',
      email: 'hrd@dexa.co.id',
      role: 'HRD_ADMIN',
      employeeId: null,
      fullName: null,
    });
    renderLogin();
    expect(await screen.findByText('monitoring page')).toBeInTheDocument();
  });
});
