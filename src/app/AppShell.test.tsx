import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { MantineProvider } from '@mantine/core';
import { AppShell } from './AppShell';

const state = vi.hoisted(() => ({
  user: null as null | { role: 'EMPLOYEE' | 'HRD_ADMIN'; email: string; fullName: string | null; employeeId: string | null; id: string },
}));
vi.mock('../auth/AuthContext', () => ({
  useAuth: () => ({ user: state.user, signOut: vi.fn(), role: state.user?.role ?? null }),
}));

function renderShell() {
  return render(
    <MantineProvider>
      <MemoryRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<div>page content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </MantineProvider>,
  );
}

describe('AppShell', () => {
  it('shows the brand, the burger and the skip link', () => {
    state.user = {
      id: 'u1',
      email: 'budi@dexa.co.id',
      role: 'EMPLOYEE',
      employeeId: 'e1',
      fullName: 'Budi Santoso',
    };
    renderShell();
    expect(screen.getByText('FlexiAttend')).toBeInTheDocument();
    expect(screen.getByLabelText('Buka menu')).toBeInTheDocument();
    expect(screen.getByText('Lewati ke konten')).toHaveAttribute('href', '#main');
  });

  it('renders the child page in the main area', () => {
    state.user = {
      id: 'u1',
      email: 'budi@dexa.co.id',
      role: 'EMPLOYEE',
      employeeId: 'e1',
      fullName: 'Budi Santoso',
    };
    renderShell();
    expect(screen.getByText('page content')).toBeInTheDocument();
    expect(document.getElementById('main')).not.toBeNull();
  });

  it('renders the role menu from the sidebar', () => {
    state.user = {
      id: 'u1',
      email: 'budi@dexa.co.id',
      role: 'EMPLOYEE',
      employeeId: 'e1',
      fullName: 'Budi Santoso',
    };
    renderShell();
    expect(screen.getByText('Today')).toBeInTheDocument();
    expect(screen.queryByText('Monitoring')).not.toBeInTheDocument();
  });
});
