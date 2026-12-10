import { NavLink, useLocation } from 'react-router-dom';
import { NavLink as MantineNavLink, Stack } from '@mantine/core';
import { NAV } from '../routes/navigation';
import { useAuth } from '../auth/AuthContext';

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { role } = useAuth();
  const { pathname } = useLocation();
  if (!role) return null;

  // Mantine owns the active style, so it needs the flag itself; the router
  // NavLink still supplies aria-current and real hrefs.
  const isActive = (to: string, end?: boolean) =>
    end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);

  return (
    <Stack gap={4}>
      {NAV[role].map((item) => (
        <MantineNavLink
          key={item.to}
          component={NavLink}
          to={item.to}
          end={item.end}
          label={item.label}
          leftSection={<item.icon size={18} stroke={1.6} />}
          onClick={onNavigate}
          active={isActive(item.to, item.end)}
        />
      ))}
    </Stack>
  );
}
