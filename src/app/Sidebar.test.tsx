import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { MantineProvider } from '@mantine/core';
import { Sidebar } from './Sidebar';
import type { Role } from '../api/types';

const state = vi.hoisted(() => ({ user: null as null | { role: Role } }));
vi.mock('../auth/AuthContext', () => ({
  useAuth: () => ({ user: state.user, role: state.user?.role ?? null }),
}));

function renderSidebar() {
  return render(
    <MantineProvider>
      <MemoryRouter>
        <Sidebar />
      </MemoryRouter>
    </MantineProvider>,
  );
}

describe('Sidebar (US-2.2: the menu follows the token role)', () => {
  it('draws nothing without a session', () => {
    state.user = null;
    const { container } = renderSidebar();
    expect(container.querySelectorAll('a')).toHaveLength(0);
  });

  it('shows the three employee links and no HRD link', () => {
    state.user = { role: 'EMPLOYEE' };
    renderSidebar();
    expect(screen.getByText('Today')).toBeInTheDocument();
    expect(screen.getByText('My history')).toBeInTheDocument();
    expect(screen.getByText('My month')).toBeInTheDocument();
    expect(screen.queryByText('Monitoring')).not.toBeInTheDocument();
    expect(screen.queryByText('Employees')).not.toBeInTheDocument();
  });

  it('shows the three HRD links and no employee-only link', () => {
    state.user = { role: 'HRD_ADMIN' };
    renderSidebar();
    expect(screen.getByText('Monitoring')).toBeInTheDocument();
    expect(screen.getByText('Employees')).toBeInTheDocument();
    expect(screen.getByText('Tracker')).toBeInTheDocument();
    expect(screen.queryByText('Today')).not.toBeInTheDocument();
    expect(screen.queryByText('My history')).not.toBeInTheDocument();
  });

  it('marks the current route with aria-current', () => {
    state.user = { role: 'EMPLOYEE' };
    render(
      <MantineProvider>
        <MemoryRouter initialEntries={['/history']}>
          <Sidebar />
        </MemoryRouter>
      </MantineProvider>,
    );
    expect(screen.getByText('My history').closest('a')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('Today').closest('a')).not.toHaveAttribute('aria-current');
  });
});
