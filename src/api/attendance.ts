import { http } from './client';
import type { AttendanceStatus, AttendanceView, DailySummary, Page } from './types';

export interface MonitoringQuery {
  from?: string;
  to?: string;
  employeeId?: string;
  status?: AttendanceStatus;
  sort?: 'workDate' | 'checkInAt' | 'status';
  order?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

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

/** HRD table: every employee for a work-date range. Server filters and pages. */
export async function monitoringList(query: MonitoringQuery): Promise<Page<AttendanceView>> {
  const { data } = await http.get<Page<AttendanceView>>('/attendance', { params: query });
  return data;
}

/** HRD detail: one row with both photo references. */
export async function monitoringDetail(id: string): Promise<AttendanceView> {
  const { data } = await http.get<AttendanceView>(`/attendance/${id}`);
  return data;
}

/** HRD daily totals. The server counts, the browser never recomputes. */
export async function summary(date?: string): Promise<DailySummary> {
  const { data } = await http.get<DailySummary>('/attendance/summary', { params: { date } });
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
