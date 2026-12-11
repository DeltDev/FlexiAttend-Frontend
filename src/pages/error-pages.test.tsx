import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { MantineProvider } from '@mantine/core';
import ForbiddenPage from './ForbiddenPage';
import NotFoundPage from './NotFoundPage';
import type { Role } from '../api/types';

const state = vi.hoisted(() => ({
  user: null as null | { role: Role; email: string },
}));
vi.mock('../auth/AuthContext', () => ({
  useAuth: () => ({ user: state.user }),
}));

function renderPage(page: 'forbidden' | 'not-found') {
  return render(
    <MantineProvider>
      <MemoryRouter initialEntries={['/x']}>
        <Routes>
          <Route path="/x" element={page === 'forbidden' ? <ForbiddenPage /> : <NotFoundPage />} />
          <Route path="/" element={<div>today home</div>} />
          <Route path="/monitoring" element={<div>monitoring home</div>} />
          <Route path="/login" element={<div>login home</div>} />
          <Route path="/employees" element={<div>employees home</div>} />
        </Routes>
      </MemoryRouter>
    </MantineProvider>,
  );
}

describe('ForbiddenPage', () => {
  it('sends an employee back to Today', () => {
    state.user = { role: 'EMPLOYEE', email: 'budi@dexa.co.id' };
    renderPage('forbidden');
    expect(screen.getByText('403')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Today' })).toHaveAttribute('href', '/');
  });

  it('sends an HRD admin back to Monitoring', () => {
    state.user = { role: 'HRD_ADMIN', email: 'hrd@dexa.co.id' };
    renderPage('forbidden');
    expect(screen.getByRole('link', { name: 'Back to Monitoring' })).toHaveAttribute(
      'href',
      '/monitoring',
    );
  });

  it('sends a signed-out visitor to login', () => {
    state.user = null;
    renderPage('forbidden');
    expect(screen.getByRole('link', { name: 'Back to Today' })).toHaveAttribute('href', '/login');
  });
});

describe('NotFoundPage', () => {
  it('shows 404 and a back-home link for the role home', () => {
    state.user = { role: 'EMPLOYEE', email: 'budi@dexa.co.id' };
    renderPage('not-found');
    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back home' })).toHaveAttribute('href', '/');
    expect(screen.queryByRole('link', { name: 'Open employees' })).not.toBeInTheDocument();
  });

  it('adds the employees link for an HRD admin', () => {
    state.user = { role: 'HRD_ADMIN', email: 'hrd@dexa.co.id' };
    renderPage('not-found');
    expect(screen.getByRole('link', { name: 'Back home' })).toHaveAttribute('href', '/monitoring');
    expect(screen.getByRole('link', { name: 'Open employees' })).toHaveAttribute('href', '/employees');
  });

  it('sends a signed-out visitor to login', () => {
    state.user = null;
    renderPage('not-found');
    expect(screen.getByRole('link', { name: 'Back home' })).toHaveAttribute('href', '/login');
  });
});
