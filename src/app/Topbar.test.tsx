import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { MantineProvider } from '@mantine/core';
import { Topbar } from './Topbar';
import type { SessionUser } from '../api/types';

const state = vi.hoisted(() => ({
  user: null as SessionUser | null,
  signOut: vi.fn(),
  openConfirmModal: vi.fn(),
}));
vi.mock('../auth/AuthContext', () => ({
  useAuth: () => ({ user: state.user, signOut: state.signOut }),
}));
vi.mock('@mantine/modals', () => ({
  modals: { openConfirmModal: (...args: unknown[]) => state.openConfirmModal(...args) },
}));

function renderTopbar() {
  return render(
    <MantineProvider>
      <MemoryRouter>
        <Topbar />
      </MemoryRouter>
    </MantineProvider>,
  );
}

const employee: SessionUser = {
  id: 'u1',
  email: 'budi@dexa.co.id',
  role: 'EMPLOYEE',
  employeeId: 'e1',
  fullName: 'Budi Santoso',
};

beforeEach(() => {
  vi.clearAllMocks();
  state.signOut.mockResolvedValue(undefined);
});

describe('Topbar', () => {
  it('renders nothing without a session', () => {
    state.user = null;
    const { container } = renderTopbar();
    expect(screen.queryByText('Sign out')).not.toBeInTheDocument();
    expect(container.querySelector('button')).toBeNull();
  });

  it('shows the employee name and the Employee badge', () => {
    state.user = employee;
    renderTopbar();
    expect(screen.getByText('Budi Santoso')).toBeInTheDocument();
    expect(screen.getByText('Employee')).toBeInTheDocument();
    expect(screen.getByText('BS')).toBeInTheDocument();
  });

  it('shows HRD Admin and falls back to the e-mail without a full name', () => {
    state.user = { ...employee, role: 'HRD_ADMIN', employeeId: null, fullName: null };
    renderTopbar();
    expect(screen.getByText('HRD Admin')).toBeInTheDocument();
    expect(screen.getByText('budi@dexa.co.id')).toBeInTheDocument();
  });

  it('opens the sign-out confirmation when sign out is clicked', async () => {
    state.user = employee;
    renderTopbar();
    await userEvent.click(screen.getByText('Budi Santoso'));

    const item = await screen.findByText('Sign out');
    await userEvent.click(item);

    expect(state.openConfirmModal).toHaveBeenCalledTimes(1);
    expect(state.openConfirmModal.mock.calls[0][0]).toMatchObject({
      title: 'Keluar dari FlexiAttend?',
      labels: { confirm: 'Keluar', cancel: 'Batal' },
    });
    expect(state.signOut).not.toHaveBeenCalled();
  });

  it('signs out and navigates to login when confirmed', async () => {
    state.user = employee;
    renderTopbar();
    await userEvent.click(screen.getByText('Budi Santoso'));
    await userEvent.click(await screen.findByText('Sign out'));

    const options = state.openConfirmModal.mock.calls[0][0] as {
      onConfirm: () => Promise<void>;
    };
    await options.onConfirm();

    expect(state.signOut).toHaveBeenCalledTimes(1);
  });
});
