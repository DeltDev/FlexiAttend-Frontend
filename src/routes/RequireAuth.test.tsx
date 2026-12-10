import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { MantineProvider } from '@mantine/core';
import { RequireAuth } from './RequireAuth';
import type { Role } from '../api/types';

// One mutable auth state, swapped per test.
const state = vi.hoisted(() => ({
  ready: true,
  user: null as null | { role: Role },
}));
vi.mock('../auth/AuthContext', () => ({
  useAuth: () => ({ user: state.user, ready: state.ready, role: state.user?.role ?? null }),
}));

function renderAt(path: string, roles?: Role[]) {
  return render(
    <MantineProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
        <Route path="/login" element={<div>login page</div>} />
        <Route path="/forbidden" element={<div>forbidden page</div>} />
        <Route
          path="/protected"
          element={
            <RequireAuth roles={roles}>
              <div>secret content</div>
            </RequireAuth>
          }
          />
        </Routes>
      </MemoryRouter>
    </MantineProvider>,
  );
}

describe('RequireAuth (US-2.2)', () => {
  it('waits for /auth/me before it renders or redirects', () => {
    state.ready = false;
    state.user = null;
    renderAt('/protected');
    expect(screen.queryByText('login page')).not.toBeInTheDocument();
    expect(screen.queryByText('secret content')).not.toBeInTheDocument();
  });

  it('sends a signed-out visitor to /login', () => {
    state.ready = true;
    state.user = null;
    renderAt('/protected');
    expect(screen.getByText('login page')).toBeInTheDocument();
  });

  it('sends the wrong role to /forbidden, not to /login', () => {
    state.ready = true;
    state.user = { role: 'EMPLOYEE' };
    renderAt('/protected', ['HRD_ADMIN']);
    expect(screen.getByText('forbidden page')).toBeInTheDocument();
    expect(screen.queryByText('secret content')).not.toBeInTheDocument();
  });

  it('renders the page for an allowed role', () => {
    state.ready = true;
    state.user = { role: 'HRD_ADMIN' };
    renderAt('/protected', ['HRD_ADMIN']);
    expect(screen.getByText('secret content')).toBeInTheDocument();
  });

  it('lets any signed-in role into a page without a role list', () => {
    state.ready = true;
    state.user = { role: 'EMPLOYEE' };
    renderAt('/protected');
    expect(screen.getByText('secret content')).toBeInTheDocument();
  });
});
