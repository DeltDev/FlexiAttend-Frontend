import { http } from './client';
import type { AttendanceView } from './types';

/** Today for the signed-in employee. The server decides the work date. */
export async function today(): Promise<AttendanceView> {
  const { data } = await http.get<AttendanceView>('/attendance/today');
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
