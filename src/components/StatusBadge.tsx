import { Badge } from '@mantine/core';
import type { AttendanceState, AttendanceStatus, EmploymentStatus } from '../api/types';

type Status = AttendanceStatus | AttendanceState | EmploymentStatus;

const LABELS: Record<Status, string> = {
  PRESENT: 'Hadir',
  LATE: 'Terlambat',
  CHECKED_IN: 'Sudah check-in',
  COMPLETED: 'Selesai',
  NOT_CHECKED_IN: 'Belum check-in',
  ACTIVE: 'Aktif',
  INACTIVE: 'Nonaktif',
};

const COLORS: Record<Status, string> = {
  PRESENT: 'present',
  LATE: 'late',
  CHECKED_IN: 'sand',
  COMPLETED: 'present',
  NOT_CHECKED_IN: 'gray',
  ACTIVE: 'present',
  INACTIVE: 'absent',
};

/** The only place a status gets a colour (US-6.2). */
export function StatusBadge({ value }: { value: Status }) {
  return (
    <Badge variant="light" color={COLORS[value]} radius="sm">
      {LABELS[value]}
    </Badge>
  );
}
