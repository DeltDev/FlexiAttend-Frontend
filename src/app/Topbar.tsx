import { useNavigate } from 'react-router-dom';
import { ActionIcon, Avatar, Badge, Group, Indicator, Menu, Text, Tooltip } from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconBell, IconLogout, IconUser } from '@tabler/icons-react';
import { useAuth } from '../auth/AuthContext';
import { initials } from '../lib/format';

export function Topbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;

  const confirmLogout = () =>
    modals.openConfirmModal({
      title: 'Keluar dari FlexiAttend?',
      children: <Text size="sm">Anda perlu login lagi untuk melihat absensi.</Text>,
      labels: { confirm: 'Keluar', cancel: 'Batal' },
      confirmProps: { color: 'red' },
      onConfirm: async () => {
        await signOut();
        navigate('/login', { replace: true });
      },
    });

  return (
    <Group justify="flex-end" gap="sm">
      <Group gap="sm">
        <Tooltip label="Notifikasi">
          <Indicator size={8} color="blue" disabled>
            <ActionIcon variant="subtle" color="gray" aria-label="Notifikasi">
              <IconBell size={18} />
            </ActionIcon>
          </Indicator>
        </Tooltip>
        <Menu position="bottom-end" withinPortal>
          <Menu.Target>
            <Group gap={8} style={{ cursor: 'pointer' }}>
              <Avatar color="blue" radius="xl" size={34}>
                {initials(user.fullName ?? user.email)}
              </Avatar>
              <div>
                <Text size="sm" fw={600} lh={1.2}>
                  {user.fullName ?? user.email}
                </Text>
                <Badge size="xs" variant="light" color={user.role === 'HRD_ADMIN' ? 'violet' : 'blue'}>
                  {user.role === 'HRD_ADMIN' ? 'HRD Admin' : 'Employee'}
                </Badge>
              </div>
            </Group>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Item leftSection={<IconUser size={16} />} disabled>
              {user.email}
            </Menu.Item>
            <Menu.Divider />
            <Menu.Item color="red" leftSection={<IconLogout size={16} />} onClick={confirmLogout}>
              Sign out
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </Group>
    </Group>
  );
}
