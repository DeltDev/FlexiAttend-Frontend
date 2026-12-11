import { http } from './client';
import type { AttendanceView } from './types';

/** Today for the signed-in employee. The server decides the work date. */
export async function today(): Promise<AttendanceView> {
  const { data } = await http.get<AttendanceView>('/attendance/today');
  return data;
}
