import { useEffect, useRef } from 'react';
import { AppShell as MantineShell, Burger, Group, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { reveal } from '../lib/animations';

// The header holds identity and the menu button; the navbar holds the
// role menu; the main area is the only scroll container. One frame.
export function AppShell() {
  const [opened, { toggle, close }] = useDisclosure(false);
  const { pathname } = useLocation();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Each route fades its blocks in. Data that arrives later simply shows.
  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    reveal(Array.from(root.children) as Element[], { distance: 16, stagger: 70, duration: 520 });
  }, [pathname]);

  return (
    <MantineShell
      header={{ height: 64 }}
      navbar={{ width: 240, breakpoint: 'md', collapsed: { mobile: !opened } }}
      padding={0}
    >
      <MantineShell.Header className="shell-header">
        <Group h="100%" px="md" justify="space-between" wrap="nowrap">
          <Group gap={10} wrap="nowrap">
            <Burger opened={opened} onClick={toggle} hiddenFrom="md" size="sm" color="white" aria-label="Buka menu" />
            <Text className="brand-wordmark" fz={20} visibleFrom="xs">
              FlexiAttend
            </Text>
            
          </Group>
          <Topbar />
        </Group>
      </MantineShell.Header>

      <MantineShell.Navbar className="shell-navbar" p="md">
        <Sidebar onNavigate={close} />
      </MantineShell.Navbar>

      <MantineShell.Main className="app-main">
        <a href="#main" className="sr-only">
          Lewati ke konten
        </a>
        <div className="app-scroll" id="main" tabIndex={-1} ref={scrollRef}>
          <Outlet />
        </div>
      </MantineShell.Main>
    </MantineShell>
  );
}
