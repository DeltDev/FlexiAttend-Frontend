import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { PlaceholderPage } from './PlaceholderPage';

describe('PlaceholderPage', () => {
  it('shows the title and the story note', () => {
    render(
      <MantineProvider>
        <PlaceholderPage title="Today" story="US-4.1" />
      </MantineProvider>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Today' })).toBeInTheDocument();
    expect(screen.getByText('Halaman ini menyusul (US-4.1).')).toBeInTheDocument();
  });
});
