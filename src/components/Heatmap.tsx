import { Box, Group, SimpleGrid, Text, UnstyledButton, useMantineTheme } from '@mantine/core';
import type { TrackerDay, TrackerDayStatus } from '../api/tracker';

const LABELS: Record<TrackerDayStatus, string> = {
  PRESENT: 'Hadir',
  LATE: 'Terlambat',
  IN_PROGRESS: 'Sedang bekerja',
  ABSENT: 'Tidak hadir',
  NOT_STARTED: 'Belum check-in',
  OFF_DAY: 'Libur',
  FUTURE: 'Akan datang',
};

// Shades chosen for the brand-red page: a light tint would vanish on it.
const COLORS: Record<TrackerDayStatus, { palette: string; shade: number }> = {
  PRESENT: { palette: 'present', shade: 7 },
  LATE: { palette: 'late', shade: 6 },
  IN_PROGRESS: { palette: 'blue', shade: 6 },
  ABSENT: { palette: 'absent', shade: 6 },
  NOT_STARTED: { palette: 'dark', shade: 5 },
  OFF_DAY: { palette: 'dark', shade: 6 },
  FUTURE: { palette: 'dark', shade: 6 },
};

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export interface HeatmapProps {
  days: TrackerDay[];
  onSelect: (day: TrackerDay) => void;
}

/**
 * Seven columns, one button per day, leading blanks for the first weekday.
 * Colour is a shortcut, never the only signal: the label carries the status
 * and the date for assistive technology.
 */
export function Heatmap({ days, onSelect }: HeatmapProps) {
  const theme = useMantineTheme();
  const ascending = [...days].sort((a, b) => a.date.localeCompare(b.date));
  const first = ascending[0]?.date;
  // getUTCDay(): 0 is Sunday, the grid starts on Monday.
  const lead = first ? (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7 : 0;

  return (
    <Box>
      <SimpleGrid cols={7} spacing={6} mb={6}>
        {WEEKDAYS.map((day) => (
          <Text key={day} size="xs" c="dimmed" ta="center" fw={600}>
            {day}
          </Text>
        ))}
      </SimpleGrid>
      <SimpleGrid cols={7} spacing={6}>
        {Array.from({ length: lead }).map((_, index) => (
          <Box key={`blank-${index}`} aria-hidden />
        ))}
        {ascending.map((day) => {
          const { palette, shade } = COLORS[day.status];
          const muted = day.status === 'OFF_DAY' || day.status === 'FUTURE';
          return (
            <UnstyledButton
              key={day.date}
              onClick={() => onSelect(day)}
              aria-label={`${day.date}, ${LABELS[day.status]}`}
              title={`${day.date} · ${LABELS[day.status]}`}
              style={{
                aspectRatio: '1 / 1',
                minHeight: 34,
                borderRadius: theme.radius.sm,
                border: `1px solid ${theme.colors.dark[5]}`,
                background: muted ? 'transparent' : theme.colors[palette][shade],
                color: muted ? theme.colors.dark[2] : 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 600,
                fontSize: 12,
              }}
            >
              {Number(day.date.slice(8, 10))}
            </UnstyledButton>
          );
        })}
      </SimpleGrid>
      <Group gap="xs" mt="md" wrap="wrap">
        {(Object.keys(LABELS) as TrackerDayStatus[]).map((status) => (
          <Group key={status} gap={4} wrap="nowrap">
            <Box
              w={10}
              h={10}
              style={{
                borderRadius: 2,
                border: `1px solid ${theme.colors.dark[5]}`,
                background:
                  status === 'OFF_DAY' || status === 'FUTURE'
                    ? 'transparent'
                    : theme.colors[COLORS[status].palette][COLORS[status].shade],
              }}
            />
            <Text size="xs" c="dimmed">
              {LABELS[status]}
            </Text>
          </Group>
        ))}
      </Group>
    </Box>
  );
}
