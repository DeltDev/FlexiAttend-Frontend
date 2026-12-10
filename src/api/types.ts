// Hand-written from GET /api/docs-json (US-6.3). The guide warns against
// a codegen step that nobody re-runs; these shapes are checked by tsc.
export type Role = 'EMPLOYEE' | 'HRD_ADMIN';
export type AttendanceStatus = 'PRESENT' | 'LATE';
export type PhotoKind = 'CHECK_IN' | 'CHECK_OUT';

export interface SessionUser {
  id: string;
  email: string;
  role: Role;
  employeeId: string | null;
  // The auth service answers null when an HRD_ADMIN has no employee row.
  fullName: string | null;
}
/** GET /auth/me (US-2.3): the profile a hard refresh resolves the role from. */
export interface MeView {
  id: string;
  email: string;
  role: Role;
  isActive: boolean;
  employee: {
    id: string;
    fullName: string;
    position: { id: string; code: string; name: string } | null;
    employmentStatus: 'ACTIVE' | 'INACTIVE';
    phone: string | null;
    joinedAt: string;
  } | null;
  createdAt: string;
}
export interface LoginResponse {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: SessionUser;
}
export interface PhotoView {
  kind: PhotoKind;
  url: string;
  mimeType: string;
  sizeBytes: number;
}
export interface AttendanceView {
  id: string;
  employeeId: string;
  workDate: string;
  checkInAt: string | null;
  checkOutAt: string | null;
  durationMinutes: number | null;
  status: AttendanceStatus;
  note: string | null;
  photos: PhotoView[];
}
export interface TodayView {
  state: 'NOT_CHECKED_IN' | 'CHECKED_IN' | 'COMPLETED';
  record: AttendanceView | null;
}
export interface EmployeeView {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  positionId: string;
  position: { id: string; code: string; name: string } | null;
  joinedAt: string;
  phone: string | null;
  employmentStatus: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
}
export interface EmployeeDetail extends EmployeeView {
  summary: { workDays: number; present: number; late: number; absent: number; totalMinutes: number };
}
export interface PositionView {
  id: string;
  code: string;
  name: string;
}
export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
export interface Page<T> {
  data: T[];
  meta: PageMeta;
}
export interface SummaryView {
  date: string;
  activeEmployees: number;
  present: number;
  late: number;
  notCheckedIn: number;
  checkedOut: number;
}
export interface TrackerDay {
  date: string;
  state: 'PRESENT' | 'LATE' | 'ABSENT' | 'OFF' | 'FUTURE';
  checkInAt: string | null;
  checkOutAt: string | null;
  durationMinutes: number | null;
}
export interface TrackerView {
  month: string;
  employeeId: string;
  days: TrackerDay[];
  totals: { present: number; late: number; absent: number; off: number; onTimeRate: number };
}
export interface NotificationView {
  id: string;
  kind: string;
  title: string;
  body: string;
  createdAt: string;
  readAt: string | null;
}
