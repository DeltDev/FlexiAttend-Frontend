import type { Role } from '../api/types';
import { IconClock, IconHistory, IconCalendarStats, IconUsers, IconLayoutDashboard } from '@tabler/icons-react';

export interface NavItem {
  label: string;
  to: string;
  icon: typeof IconClock;
  end?: boolean;
}

// One list per role. The shell renders this; it never branches on role
// to draw a different layout.
export const NAV: Record<Role, NavItem[]> = {
  EMPLOYEE: [
    { label: 'Today', to: '/', icon: IconClock, end: true },
    { label: 'My history', to: '/history', icon: IconHistory },
    { label: 'My month', to: '/tracker', icon: IconCalendarStats },
  ],
  HRD_ADMIN: [
    { label: 'Monitoring', to: '/monitoring', icon: IconLayoutDashboard },
    { label: 'Employees', to: '/employees', icon: IconUsers },
    { label: 'Tracker', to: '/tracker', icon: IconCalendarStats },
  ],
};

// The landing page after login differs per role. Used by LoginPage.
export const HOME: Record<Role, string> = { EMPLOYEE: '/', HRD_ADMIN: '/monitoring' };
