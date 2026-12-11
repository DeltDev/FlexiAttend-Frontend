import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import TodayPage from './dashboard/TodayPage';
import HistoryPage from './attendance/HistoryPage';
import MonitoringPage from './monitoring/MonitoringPage';
import AttendanceDetailPage from './monitoring/AttendanceDetailPage';
import TrackerPage from './tracker/TrackerPage';
import EmployeeCreatePage from './employees/EmployeeCreatePage';
import EmployeeDetailPage from './employees/EmployeeDetailPage';
import EmployeeEditPage from './employees/EmployeeEditPage';

function renderPage(element: React.ReactNode) {
  return render(<MantineProvider>{element}</MantineProvider>);
}

describe('placeholder pages', () => {
  it.each([
    [<TodayPage key="t" />, 'Today', 'US-4.1'],
    [<HistoryPage key="h" />, 'My history', 'US-4.4'],
    [<MonitoringPage key="m" />, 'Monitoring', 'US-5.1'],
    [<AttendanceDetailPage key="a" />, 'Attendance detail', 'US-5.2'],
    [<TrackerPage key="tr" />, 'Attendance tracker', 'US-8.5'],
    [<EmployeeCreatePage key="c" />, 'New employee', 'US-3.2'],
    [<EmployeeDetailPage key="d" />, 'Employee detail', 'US-3.4'],
    [<EmployeeEditPage key="e" />, 'Edit employee', 'US-3.3'],
  ])('renders its title and story note (%s)', (element, title, story) => {
    renderPage(element);
    expect(screen.getByRole('heading', { level: 1, name: title as string })).toBeInTheDocument();
    expect(
      screen.getByText(`Halaman ini menyusul (${story as string}).`),
    ).toBeInTheDocument();
  });
});
