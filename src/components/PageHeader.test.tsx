import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { PageHeader } from './PageHeader';

function renderHeader(props: Parameters<typeof PageHeader>[0]) {
  return render(
    <MantineProvider>
      <PageHeader {...props} />
    </MantineProvider>,
  );
}

describe('PageHeader', () => {
  it('shows the title as the h1', () => {
    renderHeader({ title: 'Data Karyawan' });
    expect(screen.getByRole('heading', { level: 1, name: 'Data Karyawan' })).toBeInTheDocument();
  });

  it('shows the subtitle when given and hides it when not', () => {
    const { rerender } = renderHeader({ title: 'T', subtitle: 'Sub text' });
    expect(screen.getByText('Sub text')).toBeInTheDocument();

    rerender(
      <MantineProvider>
        <PageHeader title="T" />
      </MantineProvider>,
    );
    expect(screen.queryByText('Sub text')).not.toBeInTheDocument();
  });

  it('renders the actions on the right', () => {
    renderHeader({ title: 'T', actions: <button>Add</button> });
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
  });
});
