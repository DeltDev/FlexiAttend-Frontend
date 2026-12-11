import { http } from './client';
import type { AttendanceView, Page } from './types';

/** Today for the signed-in employee. The server decides the work date. */
export async function today(): Promise<AttendanceView> {
  const { data } = await http.get<AttendanceView>('/attendance/today');
  return data;
}

/** Own history for a date range. The token decides the employee. */
export async function myHistory(params: {
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}): Promise<Page<AttendanceView>> {
  const { data } = await http.get<Page<AttendanceView>>('/attendance/me', { params });
  return data;
}

/** Check in with a required photo. The status comes from the server clock. */
export async function checkIn(photo: File | Blob, note?: string): Promise<AttendanceView> {
  const form = new FormData();
  form.append('photo', photo, photo instanceof File ? photo.name : 'check-in.jpg');
  if (note?.trim()) form.append('note', note.trim());
  const { data } = await http.post<AttendanceView>('/attendance/check-in', form);
  return data;
}

/** Check out. The second photo is optional; the server clock decides the time. */
export async function checkOut(photo?: File | Blob | null): Promise<AttendanceView> {
  const form = new FormData();
  if (photo) form.append('photo', photo, photo instanceof File ? photo.name : 'check-out.jpg');
  const { data } = await http.post<AttendanceView>('/attendance/check-out', form);
  return data;
}
