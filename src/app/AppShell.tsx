import { useEffect, useRef } from 'react';
import { AppShell as MantineShell, Burger, Group, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { reveal } from '../lib/animations';

/**
 * One frame for every signed-in screen: role menu on the left, identity on
 * top, and one scroll container in the middle. Below the navbar breakpoint the
 * same menu becomes a drawer: Escape closes it, Tab stays inside it, and focus
 * goes back to the burger that opened it.
 */
export function AppShell() {
  const [opened, { toggle, close }] = useDisclosure(false);
  const { pathname } = useLocation();
  const scrollRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);

  // Each route fades its blocks in. Data that arrives later simply shows.
  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    reveal(Array.from(root.children) as Element[], { distance: 16, stagger: 70, duration: 520 });
  }, [pathname]);

  // Escape closes the drawer, like every other overlay in the app.
  useEffect(() => {
    if (!opened) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [opened, close]);

  // Keep Tab inside the open drawer, and land on the first link.
  useEffect(() => {
    const node = drawerRef.current;
    if (!opened || !node) return;
    const focusables = () =>
      Array.from(
        node.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);

    focusables()[0]?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    node.addEventListener('keydown', onKey);
    return () => node.removeEventListener('keydown', onKey);
  }, [opened]);

  // Focus returns to the burger when the drawer closes.
  const wasOpened = useRef(false);
  useEffect(() => {
    if (wasOpened.current && !opened) burgerRef.current?.focus();
    wasOpened.current = opened;
  }, [opened]);

  return (
    <MantineShell
      header={{ height: 64 }}
      navbar={{ width: 240, breakpoint: 'md', collapsed: { mobile: !opened } }}
      padding={0}
    >
      <MantineShell.Header className="shell-header">
        {/* First focusable element: Tab, then Enter, then the page. */}
        <a href="#main" className="skip-link">
          Lewati ke konten
        </a>
        <Group h="100%" px="md" justify="space-between" wrap="nowrap">
          <Group gap={10} wrap="nowrap">
            <Burger
              ref={burgerRef}
              opened={opened}
              onClick={toggle}
              hiddenFrom="md"
              size="sm"
              color="white"
              aria-label="Buka menu"
            />
            <Text className="brand-wordmark" fz={20} visibleFrom="xs">
              FlexiAttend
            </Text>
          </Group>
          <Topbar />
        </Group>
      </MantineShell.Header>

      <MantineShell.Navbar className="shell-navbar" p="md">
        <div ref={drawerRef}>
          <Sidebar onNavigate={close} />
        </div>
      </MantineShell.Navbar>

      <MantineShell.Main className="app-main">
        <div className="app-scroll" id="main" tabIndex={-1} ref={scrollRef}>
          <Outlet />
        </div>
      </MantineShell.Main>
    </MantineShell>
  );
}
