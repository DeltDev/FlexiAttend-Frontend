import { AppShell as MantineShell, Burger, Group, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

// The header holds identity and the menu button; the navbar holds the
// role menu; the main area is the only scroll container. One frame.
export function AppShell() {
  const [opened, { toggle, close }] = useDisclosure(false);

  return (
    <MantineShell
      header={{ height: 64 }}
      navbar={{ width: 240, breakpoint: 'md', collapsed: { mobile: !opened } }}
      padding={0}
    >
      <MantineShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group gap="sm">
            <Burger opened={opened} onClick={toggle} hiddenFrom="md" size="sm" aria-label="Buka menu" />
            <Text fw={700}>FlexiAttend</Text>
          </Group>
          <Topbar />
        </Group>
      </MantineShell.Header>

      <MantineShell.Navbar p="md">
        <Sidebar onNavigate={close} />
      </MantineShell.Navbar>

      <MantineShell.Main className="app-main">
        <a href="#main" className="sr-only">
          Lewati ke konten
        </a>
        <div className="app-scroll" id="main" tabIndex={-1}>
          <Outlet />
        </div>
      </MantineShell.Main>
    </MantineShell>
  );
}
