import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { StatusBadge } from './StatusBadge';

function renderBadge(value: Parameters<typeof StatusBadge>[0]['value']) {
  return render(
    <MantineProvider>
      <StatusBadge value={value} />
    </MantineProvider>,
  );
}

describe('StatusBadge', () => {
  it.each([
    ['PRESENT', 'Hadir'],
    ['LATE', 'Terlambat'],
    ['CHECKED_IN', 'Sudah check-in'],
    ['COMPLETED', 'Selesai'],
    ['NOT_CHECKED_IN', 'Belum check-in'],
    ['ACTIVE', 'Aktif'],
    ['INACTIVE', 'Nonaktif'],
  ] as const)('shows the label for %s', (value, label) => {
    renderBadge(value);
    expect(screen.getByText(label)).toBeInTheDocument();
  });
});
