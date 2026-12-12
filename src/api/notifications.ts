import { http } from './client';

export interface NotificationView {
  id: string;
  type: string;
  title: string;
  body: string;
  payload: Record<string, unknown>;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationPage {
  data: NotificationView[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export interface Ticket {
  ticket: string;
  expiresAt: string;
}

/** Newest first; the server owns the paging. */
export async function list(params: { unreadOnly?: boolean; page?: number; limit?: number } = {}) {
  const { data } = await http.get<NotificationPage>('/notifications', {
    params: {
      unreadOnly: params.unreadOnly ? 'true' : undefined,
      page: params.page,
      limit: params.limit,
    },
  });
  return data;
}

export async function unreadCount(): Promise<number> {
  const { data } = await http.get<{ unread: number }>('/notifications/unread-count');
  return data.unread;
}

/** Idempotent: the first call stamps the time, a later one keeps it. */
export async function markRead(id: string): Promise<NotificationView> {
  const { data } = await http.put<NotificationView>(`/notifications/${id}/read`);
  return data;
}

export async function markAllRead(): Promise<number> {
  const { data } = await http.put<{ updated: number }>('/notifications/read-all');
  return data.updated;
}

/** EventSource cannot send a header, so the token is traded for a ticket. */
export async function ticket(): Promise<Ticket> {
  const { data } = await http.post<Ticket>('/notifications/stream-ticket');
  return data;
}
