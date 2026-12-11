
import type { components as AttendanceSchemas } from './generated/attendance';

export type Role = 'EMPLOYEE' | 'HRD_ADMIN';
export type AttendanceStatus = 'PRESENT' | 'LATE';
export type PhotoKind = 'CHECK_IN' | 'CHECK_OUT';
export type AttendanceState = 'NOT_CHECKED_IN' | 'CHECKED_IN' | 'COMPLETED';
export type EmploymentStatus = 'ACTIVE' | 'INACTIVE';

export interface SessionUser {
  id: string;
  email: string;
  role: Role;
  employeeId: string | null;

  fullName: string | null;
}

export interface MeView {
  id: string;
  email: string;
  role: Role;
  isActive: boolean;
  employee: {
    id: string;
    fullName: string;
    position: { id: string; code: string; name: string } | null;
    employmentStatus: EmploymentStatus;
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
  id: string | null;
  employeeId: string | null;
  employee: { fullName: string; position: string | null } | null;
  workDate: string;
  checkInAt: string | null;
  checkOutAt: string | null;
  durationMinutes: number | null;
  status: AttendanceStatus | null;
  note: string | null;
  state: AttendanceState;
  photos: PhotoView[];
}
export interface EmployeeView {
  id: string;
  email: string;
  fullName: string;
  position: { id: string; code: string; name: string } | null;
  phone: string | null;
  joinedAt: string;
  employmentStatus: EmploymentStatus;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
export interface AttendanceSummary {
  from: string;
  to: string;
  present: number;
  late: number;
  checkedOut: number;
  totalRecords: number;
}
export interface EmployeeDetail extends EmployeeView {
  summary: AttendanceSummary;
}
export interface CreatedEmployee {
  employee: EmployeeView;
  user: { id: string; email: string; role: Role };
  temporaryPassword: string;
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

/** Generated from docs/openapi.attendance.json (`pnpm gen:api`). */
export type DailySummary = AttendanceSchemas['schemas']['DailySummaryDto'];
export interface NotificationView {
  id: string;
  kind: string;
  title: string;
  body: string;
  createdAt: string;
  readAt: string | null;
}
