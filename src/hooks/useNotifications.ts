import { useCallback, useEffect, useRef, useState } from 'react';
import * as notificationsApi from '../api/notifications';
import type { NotificationView } from '../api/notifications';

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '/api';
const RECONNECT_MS = 5000;

/**
 * One stream per tab. The ticket is single use, so a reconnect always asks for
 * a new one; the browser's own retry would replay a spent ticket and fail in a
 * loop. The stream is a channel, not the truth: every reconnect refetches the
 * list, which is the only catch-up path.
 */
export function useNotifications(enabled: boolean) {
  const [items, setItems] = useState<NotificationView[]>([]);
  const [unread, setUnread] = useState(0);
  const [connected, setConnected] = useState(false);
  const source = useRef<EventSource | null>(null);
  const timer = useRef<number | null>(null);
  const closed = useRef(false);

  const refresh = useCallback(async () => {
    try {
      const page = await notificationsApi.list({ limit: 10 });
      setItems(page.data);
      setUnread(await notificationsApi.unreadCount());
    } catch {
      // A failed refresh leaves the last good list in place.
    }
  }, []);

  const closeStream = useCallback(() => {
    closed.current = true;
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
    source.current?.close();
    source.current = null;
    setConnected(false);
  }, []);

  useEffect(() => {
    if (!enabled || !localStorage.getItem('flexi.token')) return;
    closed.current = false;

    const connect = async () => {
      if (closed.current) return;
      try {
        const { ticket } = await notificationsApi.ticket();
        if (closed.current) return;
        const stream = new EventSource(
          `${API_BASE}/notifications/stream?ticket=${encodeURIComponent(ticket)}`,
          { withCredentials: false },
        );
        source.current?.close();
        source.current = stream;

        stream.addEventListener('unread-count', (event) => {
          try {
            setUnread(Number(JSON.parse((event as MessageEvent).data).unread ?? 0));
          } catch {
            // ignore a malformed frame
          }
        });
        stream.addEventListener('notification', async (event) => {
          try {
            const row = JSON.parse((event as MessageEvent).data) as NotificationView;
            setItems((current) => [row, ...current.filter((item) => item.id !== row.id)].slice(0, 10));
            await refresh();
          } catch {
            await refresh();
          }
        });
        stream.addEventListener('heartbeat', () => setConnected(true));
        stream.onopen = () => setConnected(true);
        stream.onerror = () => {
          stream.close();
          source.current = null;
          setConnected(false);
          if (!closed.current) timer.current = window.setTimeout(() => void connect(), RECONNECT_MS);
        };
        // One catch-up on every open, so a missed event is not a lost row.
        await refresh();
      } catch {
        if (!closed.current) timer.current = window.setTimeout(() => void connect(), RECONNECT_MS);
      }
    };

    void connect();
    return () => closeStream();
  }, [enabled, refresh, closeStream]);

  const markAll = useCallback(async () => {
    await notificationsApi.markAllRead();
    setItems((current) => current.map((item) => ({ ...item, readAt: item.readAt ?? new Date().toISOString() })));
    setUnread(0);
  }, []);

  const markOne = useCallback(async (id: string) => {
    const row = await notificationsApi.markRead(id);
    setItems((current) => current.map((item) => (item.id === id ? row : item)));
  }, []);

  return { items, unread, connected, refresh, markAll, markOne, closeStream };
}
