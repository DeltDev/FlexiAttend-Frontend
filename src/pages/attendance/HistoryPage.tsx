import { useEffect, useState } from 'react';
import { Button, Group, Modal, Paper, Stack, Text, TextInput, Title } from '@mantine/core';
import { IconPhoto } from '@tabler/icons-react';
import { attendanceApi } from '../../api';
import { toApiError } from '../../api/errors';
import type { AttendanceView, Page, PhotoView } from '../../api/types';
import { DataTable, EmptyState, PageHeader, PhotoPreview, StatusBadge, type Column } from '../../components';
import { formatDay, formatTime, jakartaDate, jakartaMonth } from '../../lib/date';
import { duration } from '../../lib/format';

/** Own history, with the photo proof a click away. */
export default function HistoryPage() {
  const [from, setFrom] = useState(() => `${jakartaMonth()}-01`);
  const [to, setTo] = useState(() => jakartaDate());
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Page<AttendanceView> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [photos, setPhotos] = useState<{ record: AttendanceView; photo: PhotoView } | null>(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    attendanceApi
      .myHistory({ from, to, page, limit: 20 })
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
  }, [from, to, page]);

  const columns: Column<AttendanceView>[] = [
    { key: 'date', header: 'Tanggal', render: (row) => formatDay(row.workDate) },
    { key: 'in', header: 'Check-in', render: (row) => formatTime(row.checkInAt) },
    { key: 'out', header: 'Check-out', render: (row) => formatTime(row.checkOutAt) },
    { key: 'duration', header: 'Durasi', render: (row) => duration(row.durationMinutes) },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (row.status ? <StatusBadge value={row.status} /> : '—'),
    },
    {
      key: 'photos',
      header: 'Bukti',
      render: (row) => (
        <Group gap={4}>
          {row.photos.length === 0 && (
            <Text size="xs" c="dimmed">
              —
            </Text>
          )}
          {row.photos.map((photo) => (
            <Button
              key={photo.kind}
              size="compact-xs"
              variant="light"
              leftSection={<IconPhoto size={14} />}
              onClick={() => setPhotos({ record: row, photo })}
            >
              {photo.kind === 'CHECK_IN' ? 'Masuk' : 'Keluar'}
            </Button>
          ))}
        </Group>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Riwayat Absensi" subtitle="Absensi Anda pada rentang tanggal ini." />

      <Paper p="md" mb="md" withBorder>
        <Group align="flex-end">
          <TextInput
            label="Dari"
            type="date"
            value={from}
            onChange={(event) => {
              setFrom(event.currentTarget.value);
              setPage(1);
            }}
          />
          <TextInput
            label="Sampai"
            type="date"
            value={to}
            onChange={(event) => {
              setTo(event.currentTarget.value);
              setPage(1);
            }}
          />
        </Group>
      </Paper>

      <DataTable
        rows={result?.data ?? []}
        columns={columns}
        rowKey={(row) => row.id ?? `${row.workDate}-${row.checkInAt}`}
        loading={loading}
        error={error}
        empty={
          <EmptyState
            title="Belum ada absensi"
            description="Tidak ada catatan absensi pada rentang tanggal ini."
          />
        }
        page={page}
        totalPages={result?.meta.totalPages}
        total={result?.meta.total}
        onPageChange={setPage}
      />

      <Modal
        opened={photos !== null}
        onClose={() => setPhotos(null)}
        title={photos ? `Foto ${photos.photo.kind === 'CHECK_IN' ? 'check-in' : 'check-out'}` : ''}
        centered
      >
        {photos && (
          <Stack>
            <Title order={4} fz={15}>
              {formatDay(photos.record.workDate)}
            </Title>
            <PhotoPreview url={photos.photo.url} alt="Foto bukti absensi" />
          </Stack>
        )}
      </Modal>
    </>
  );
}
