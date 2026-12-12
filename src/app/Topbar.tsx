import { useNavigate } from 'react-router-dom';
import {
  ActionIcon,
  Avatar,
  Badge,
  Button,
  Divider,
  Group,
  Indicator,
  Menu,
  ScrollArea,
  Stack,
  Text,
  Tooltip,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconBell, IconBellOff, IconCheck, IconLogout, IconUser } from '@tabler/icons-react';
import { useAuth } from '../auth/AuthContext';
import { useNotifications } from '../hooks/useNotifications';
import { initials } from '../lib/format';
import { formatTime } from '../lib/date';

export function Topbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { items, unread, refresh, markAll, markOne } = useNotifications(Boolean(user));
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
    <Group justify="flex-end" gap="sm" wrap="nowrap">
      <Menu
        position="bottom-end"
        withinPortal
        width={340}
        onOpen={() => void refresh()}
      >
        <Menu.Target>
          <Tooltip label={`Notifikasi${unread ? ` (${unread} belum dibaca)` : ''}`}>
            <Indicator size={16} color="red" label={unread > 9 ? '9+' : unread} disabled={unread === 0} offset={4}>
              <ActionIcon variant="transparent" c="white" aria-label={`Notifikasi, ${unread} belum dibaca`}>
                <IconBell size={18} />
              </ActionIcon>
            </Indicator>
          </Tooltip>
        </Menu.Target>
        <Menu.Dropdown>
          <Group justify="space-between" px="sm" py={6}>
            <Text size="sm" fw={600}>
              Notifikasi
            </Text>
            <Button
              size="compact-xs"
              variant="subtle"
              leftSection={<IconCheck size={14} />}
              disabled={unread === 0}
              onClick={() => void markAll()}
            >
              Tandai semua
            </Button>
          </Group>
          <Divider />
          <ScrollArea.Autosize mah={320}>
            {items.length === 0 && (
              <Stack align="center" py="md" gap={6}>
                <IconBellOff size={20} />
                <Text size="sm" c="dimmed">
                  Belum ada notifikasi.
                </Text>
              </Stack>
            )}
            {items.map((item) => (
              <Menu.Item
                key={item.id}
                onClick={() => void markOne(item.id)}
                style={{ whiteSpace: 'normal' }}
              >
                <Group justify="space-between" gap="xs" wrap="nowrap" align="flex-start">
                  <div>
                    <Text size="sm" fw={item.readAt ? 500 : 700}>
                      {item.title}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {item.body}
                    </Text>
                    <Text size="xs" c="dimmed" mt={2}>
                      {formatTime(item.createdAt)} WIB
                    </Text>
                  </div>
                  {!item.readAt && <Badge size="6px" circle color="red" aria-label="Belum dibaca" />}
                </Group>
              </Menu.Item>
            ))}
          </ScrollArea.Autosize>
        </Menu.Dropdown>
      </Menu>

      <Menu position="bottom-end" withinPortal>
        <Menu.Target>
          <Group gap={8} style={{ cursor: 'pointer' }} wrap="nowrap">
            <Avatar color="sand" variant="filled" radius="xl" size={34}>
              {initials(user.fullName ?? user.email)}
            </Avatar>
            <div>
              <Text size="sm" fw={600} lh={1.2} visibleFrom="sm">
                {user.fullName ?? user.email}
              </Text>
              <Badge size="xs" variant="light" color={user.role === 'HRD_ADMIN' ? 'sand' : 'gray'} visibleFrom="sm">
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
  );
}
