import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from './AuthContext';
import { TOKEN_KEY, USER_KEY } from '../api/client';
import { ApiError } from '../api/errors';
import type { SessionUser } from '../api/types';

const api = vi.hoisted(() => ({
  login: vi.fn(),
  me: vi.fn(),
  logout: vi.fn(),
  toSessionUser: (profile: {
    id: string;
    email: string;
    role: SessionUser['role'];
    employee: { id: string; fullName: string } | null;
  }): SessionUser => ({
    id: profile.id,
    email: profile.email,
    role: profile.role,
    employeeId: profile.employee?.id ?? null,
    fullName: profile.employee?.fullName ?? null,
  }),
}));
vi.mock('../api/auth', () => api);

const budi: SessionUser = {
  id: 'user-1',
  email: 'budi@dexa.co.id',
  role: 'EMPLOYEE',
  employeeId: 'emp-1',
  fullName: 'Budi Santoso',
};

function Probe() {
  const { user, ready, role, signIn, signOut, is } = useAuth();
  return (
    <div>
      <span data-testid="ready">{String(ready)}</span>
      <span data-testid="role">{role ?? 'none'}</span>
      <span data-testid="user">{user ? user.email : 'none'}</span>
      <span data-testid="is-employee">{String(is('EMPLOYEE'))}</span>
      <button onClick={() => void signIn('budi@dexa.co.id', 'Rahasia#2026').catch(() => {})}>
        in
      </button>
      <button onClick={() => void signOut()}>out</button>
    </div>
  );
}

function renderProbe() {
  return render(
    <AuthProvider>
      <Probe />
    </AuthProvider>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  api.logout.mockResolvedValue(undefined);
});

describe('AuthContext', () => {
  it('is ready at once when no token is stored and does not call /auth/me', async () => {
    renderProbe();
    await waitFor(() => expect(screen.getByTestId('ready')).toHaveTextContent('true'));
    expect(api.me).not.toHaveBeenCalled();
    expect(screen.getByTestId('user')).toHaveTextContent('none');
  });

  it('keeps the stored session when /auth/me confirms it', async () => {
    localStorage.setItem(TOKEN_KEY, 'jwt');
    api.me.mockResolvedValue(budi);
    renderProbe();
    await waitFor(() => expect(screen.getByTestId('role')).toHaveTextContent('EMPLOYEE'));
    expect(screen.getByTestId('user')).toHaveTextContent('budi@dexa.co.id');
    expect(screen.getByTestId('is-employee')).toHaveTextContent('true');
  });

  it('keeps the cached session when /auth/me is not available (404, US-2.3 pending)', async () => {
    localStorage.setItem(TOKEN_KEY, 'jwt');
    localStorage.setItem(USER_KEY, JSON.stringify(budi));
    api.me.mockRejectedValue(new ApiError(404, ['Cannot GET /api/auth/me']));
    renderProbe();
    await waitFor(() => expect(screen.getByTestId('ready')).toHaveTextContent('true'));
    expect(screen.getByTestId('user')).toHaveTextContent('budi@dexa.co.id');
    expect(localStorage.getItem(TOKEN_KEY)).toBe('jwt');
  });

  it('maps the /auth/me profile back to the login shape (employeeId, fullName)', async () => {
    localStorage.setItem(TOKEN_KEY, 'jwt');
    api.me.mockResolvedValue({
      id: 'user-1',
      email: 'budi@dexa.co.id',
      role: 'EMPLOYEE',
      isActive: true,
      employee: { id: 'emp-9', fullName: 'Budi Santoso' },
      createdAt: '2024-02-28T02:10:00.000Z',
    });
    renderProbe();
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('budi@dexa.co.id'));
    const stored = JSON.parse(localStorage.getItem(USER_KEY) ?? '{}');
    expect(stored.employeeId).toBe('emp-9');
    expect(stored.fullName).toBe('Budi Santoso');
  });

  it('drops the session when /auth/me answers 401', async () => {
    localStorage.setItem(TOKEN_KEY, 'jwt');
    localStorage.setItem(USER_KEY, JSON.stringify(budi));
    api.me.mockRejectedValue(new ApiError(401, ['Sesi Anda telah berakhir, silakan login kembali']));
    renderProbe();
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('none'));
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(localStorage.getItem(USER_KEY)).toBeNull();
  });

  it('stores the token and the user on sign-in', async () => {
    api.login.mockResolvedValue({
      accessToken: 'jwt-new',
      tokenType: 'Bearer',
      expiresIn: 28800,
      user: budi,
    });
    renderProbe();
    await waitFor(() => expect(screen.getByTestId('ready')).toHaveTextContent('true'));
    await userEvent.click(screen.getByText('in'));
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('budi@dexa.co.id'));
    expect(api.login).toHaveBeenCalledWith('budi@dexa.co.id', 'Rahasia#2026');
    expect(localStorage.getItem(TOKEN_KEY)).toBe('jwt-new');
    expect(JSON.parse(localStorage.getItem(USER_KEY) ?? '{}').role).toBe('EMPLOYEE');
  });

  it('does not store anything when sign-in is rejected', async () => {
    api.login.mockRejectedValue(new Error('401'));
    renderProbe();
    await waitFor(() => expect(screen.getByTestId('ready')).toHaveTextContent('true'));
    await userEvent.click(screen.getByText('in'));
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('none'));
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it('clears the session on sign-out, even when the server call fails', async () => {
    localStorage.setItem(TOKEN_KEY, 'jwt');
    localStorage.setItem(USER_KEY, JSON.stringify(budi));
    api.me.mockResolvedValue(budi);
    api.logout.mockRejectedValue(new Error('dead token'));
    renderProbe();
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('budi@dexa.co.id'));
    await userEvent.click(screen.getByText('out'));
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('none'));
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(localStorage.getItem(USER_KEY)).toBeNull();
  });
});
