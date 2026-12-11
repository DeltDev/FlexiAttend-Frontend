import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import TrackerPage from './tracker/TrackerPage';
import HistoryPage from './attendance/HistoryPage';
import MonitoringPage from './monitoring/MonitoringPage';
import AttendanceDetailPage from './monitoring/AttendanceDetailPage';

function renderPage(element: React.ReactNode) {
  return render(<MantineProvider>{element}</MantineProvider>);
}

describe('placeholder pages', () => {
  it.each([
    [<HistoryPage key="h" />, 'My history', 'US-4.4'],
    [<MonitoringPage key="m" />, 'Monitoring', 'US-5.1'],
    [<AttendanceDetailPage key="a" />, 'Attendance detail', 'US-5.2'],
    [<TrackerPage key="tr" />, 'Attendance tracker', 'US-8.5'],
  ])('renders its title and story note (%s)', (element, title, story) => {
    renderPage(element);
    expect(screen.getByRole('heading', { level: 1, name: title as string })).toBeInTheDocument();
    expect(
      screen.getByText(`Halaman ini menyusul (${story as string}).`),
    ).toBeInTheDocument();
  });
});
