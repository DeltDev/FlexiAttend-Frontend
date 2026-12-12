import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ActionIcon,
  Alert,
  Button,
  Group,
  Modal,
  Paper,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { IconChevronLeft, IconChevronRight, IconRefresh } from '@tabler/icons-react';
import { trackerApi } from '../../api';
import { toApiError } from '../../api/errors';
import type { TrackerDay, TrackerResult } from '../../api/tracker';
import { Heatmap, KpiTile, PageHeader, StatusBadge } from '../../components';
import { formatDay, formatTime, jakartaMonth } from '../../lib/date';
import { duration } from '../../lib/format';

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

/** `YYYY-MM` from the URL, or this month in Jakarta. */
function monthFrom(param: string | null): string {
  return param && /^\d{4}-(0[1-9]|1[0-2])$/.test(param) ? param : jakartaMonth();
}

function monthRange(month: string): { from: string; to: string } {
  const [year, index] = month.split('-').map(Number);
  const last = new Date(Date.UTC(year, index, 0)).getUTCDate();
  return { from: `${month}-01`, to: `${month}-${String(last).padStart(2, '0')}` };
}

function monthLabel(month: string): string {
  const [year, index] = month.split('-').map(Number);
  return `${MONTH_NAMES[index - 1]} ${year}`;
}

function shiftMonth(month: string, delta: number): string {
  const [year, index] = month.split('-').map(Number);
  const at = new Date(Date.UTC(year, index - 1 + delta, 1));
  return `${at.getUTCFullYear()}-${String(at.getUTCMonth() + 1).padStart(2, '0')}`;
}

/**
 * The month is the only input and it lives in the URL, like every other
 * filter here. Every number on the tiles comes from the response; the screen
 * does no arithmetic, so the grid and the tiles cannot disagree.
 */
export default function TrackerPage() {
  const [params, setParams] = useSearchParams();
  const month = monthFrom(params.get('month'));
  const [result, setResult] = useState<TrackerResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<TrackerDay | null>(null);

  useEffect(() => {
    let alive = true;
    const { from, to } = monthRange(month);
    setLoading(true);
    setError(null);
    trackerApi
      .tracker(from, to)
      .then((data) => {
        if (alive) setResult(data);
      })
      .catch((failure: unknown) => {
        if (alive) setError(toApiError(failure).messages.join(' '));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [month]);

  const goToMonth = (next: string) => {
    const updated = new URLSearchParams(params);
    updated.set('month', next);
    setParams(updated, { replace: true });
  };

  const totals = result?.totals;

  return (
    <>
      <PageHeader
        title="Pelacak Kehadiran"
        subtitle="Ringkasan kehadiran Anda pada bulan ini."
        actions={
          <Group gap={4} wrap="nowrap">
            <ActionIcon
              variant="light"
              aria-label="Bulan sebelumnya"
              onClick={() => goToMonth(shiftMonth(month, -1))}
            >
              <IconChevronLeft size={16} />
            </ActionIcon>
            <Text fw={600} w={130} ta="center">
              {monthLabel(month)}
            </Text>
            <ActionIcon
              variant="light"
              aria-label="Bulan berikutnya"
              onClick={() => goToMonth(shiftMonth(month, 1))}
            >
              <IconChevronRight size={16} />
            </ActionIcon>
          </Group>
        }
      />

      {loading && (
        <Stack>
          <SimpleGrid cols={{ base: 2, sm: 3, lg: 5 }} mb="md">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} height={92} radius="md" />
            ))}
          </SimpleGrid>
          <Skeleton height={320} radius="md" />
        </Stack>
      )}

      {!loading && error && (
        <>
          <Alert color="red" mb="md">
            {error}
          </Alert>
          <Button variant="light" leftSection={<IconRefresh size={16} />} onClick={() => goToMonth(month)}>
            Coba lagi
          </Button>
        </>
      )}

      {!loading && !error && result && totals && (
        <>
          <SimpleGrid cols={{ base: 2, sm: 3, lg: 5 }} mb="md">
            <KpiTile
              label="Kehadiran"
              value={`${totals.attendanceRate}%`}
              hint={`${totals.attendedDays} dari ${totals.expectedDays} hari kerja`}
            />
            <KpiTile
              label="Ketepatan waktu"
              value={`${totals.punctualityRate}%`}
              hint={`${totals.presentDays} tepat waktu, ${totals.lateDays} terlambat`}
            />
            <KpiTile
              label="Total jam kerja"
              value={`${(totals.totalMinutes / 60).toFixed(1)} jam`}
              hint={`${totals.absentDays} hari tanpa catatan`}
            />
            <KpiTile
              label="Rata-rata durasi"
              value={duration(totals.averageMinutes)}
              hint="Hari selesai saja"
            />
            <KpiTile
              label="Streak"
              value={`${result.streak.current} hari`}
              hint={`Terpanjang bulan ini ${result.streak.longest} hari`}
            />
          </SimpleGrid>

          <Paper withBorder p={{ base: 'xs', sm: 'md' }}>
            {totals.expectedDays === 0 && (
              <Text size="sm" c="dimmed" mb="sm">
                Belum ada data kehadiran pada bulan ini.
              </Text>
            )}
            <div style={{ overflowX: 'auto' }}>
              <div style={{ minWidth: 320 }}>
                <Heatmap days={result.days} onSelect={setSelected} />
              </div>
            </div>
          </Paper>
        </>
      )}

      <Modal
        opened={selected !== null}
        onClose={() => setSelected(null)}
        title={selected ? formatDay(selected.date) : ''}
        centered
      >
        {selected && (
          <Stack gap="xs">
            <Group justify="space-between">
              <Title order={4} fz={15}>
                {formatDay(selected.date)}
              </Title>
              <StatusBadge value={selected.status === 'OFF_DAY' ? 'PRESENT' : selected.status} />
            </Group>
            <Text size="sm">Check-in: {formatTime(selected.checkInAt)}</Text>
            <Text size="sm">Check-out: {formatTime(selected.checkOutAt)}</Text>
            <Text size="sm">Durasi: {duration(selected.durationMinutes)}</Text>
            {selected.note && <Text size="sm">Catatan: {selected.note}</Text>}
            {!selected.expected && (
              <Text size="sm" c="dimmed">
                Hari ini tidak dihitung sebagai hari kerja.
              </Text>
            )}
          </Stack>
        )}
      </Modal>
    </>
  );
}
