import { http } from './client';

export type TrackerDayStatus =
  | 'PRESENT'
  | 'LATE'
  | 'IN_PROGRESS'
  | 'ABSENT'
  | 'NOT_STARTED'
  | 'OFF_DAY'
  | 'FUTURE';

export interface TrackerDay {
  date: string;
  status: TrackerDayStatus;
  expected: boolean;
  checkInAt: string | null;
  checkOutAt: string | null;
  durationMinutes: number | null;
  attendanceId: string | null;
  note: string | null;
}

export interface TrackerResult {
  range: { from: string; to: string };
  totals: {
    expectedDays: number;
    attendedDays: number;
    presentDays: number;
    lateDays: number;
    absentDays: number;
    attendanceRate: number;
    punctualityRate: number;
    totalMinutes: number;
    averageMinutes: number;
  };
  streak: { current: number; longest: number };
  days: TrackerDay[];
}

/** The employee comes from the token; only the range is sent. */
export async function tracker(from: string, to: string): Promise<TrackerResult> {
  const { data } = await http.get<TrackerResult>('/attendance/tracker', { params: { from, to } });
  return data;
}
