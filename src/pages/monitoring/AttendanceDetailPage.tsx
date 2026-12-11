import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Alert, Button, Card, Group, Loader, Paper, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { IconArrowLeft, IconCalendarStats, IconLogin2, IconLogout } from '@tabler/icons-react';
import { attendanceApi } from '../../api';
import { toApiError } from '../../api/errors';
import type { AttendanceView, PhotoKind, PhotoView } from '../../api/types';
import { PageHeader, PhotoPreview, StatusBadge } from '../../components';
import { formatLongDate, formatTime } from '../../lib/date';
import { bytes, duration } from '../../lib/format';

const PHOTOS: Array<{ kind: PhotoKind; label: string; icon: typeof IconLogin2 }> = [
  { kind: 'CHECK_IN', label: 'Check-in', icon: IconLogin2 },
  { kind: 'CHECK_OUT', label: 'Check-out', icon: IconLogout },
];

/** One attendance in full, so HRD can judge a late arrival at a glance. */
export default function AttendanceDetailPage() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const [record, setRecord] = useState<AttendanceView | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    attendanceApi
      .monitoringDetail(id)
      .then((data) => {
        if (alive) setRecord(data);
      })
      .catch((failure: unknown) => {
        if (alive) setError(toApiError(failure).messages.join(' '));
      });
    return () => {
      alive = false;
    };
  }, [id]);

  const back = (
    <Button
      variant="default"
      leftSection={<IconArrowLeft size={16} />}
      component={Link}
      to={`/monitoring${params.toString() ? `?${params.toString()}` : ''}`}
    >
      Kembali
    </Button>
  );

  if (error) {
    return (
      <>
        <PageHeader title="Detail absensi" actions={back} />
        <Alert color="red">{error}</Alert>
      </>
    );
  }
  if (!record) {
    return (
      <>
        <PageHeader title="Detail absensi" actions={back} />
        <Group justify="center" py="xl">
          <Loader />
        </Group>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={record.employee?.fullName ?? 'Detail absensi'}
        subtitle={formatLongDate(record.workDate)}
        actions={back}
      />

      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
        <Paper p="lg" withBorder>
          <Stack gap={6}>
            <Group justify="space-between">
              <Title order={3} fz={16}>
                Waktu
              </Title>
              {record.status && <StatusBadge value={record.status} />}
            </Group>
            <Row label="Posisi" value={record.employee?.position ?? '—'} />
            <Row label="Check-in" value={formatTime(record.checkInAt)} />
            <Row
              label="Check-out"
              value={record.checkOutAt ? formatTime(record.checkOutAt) : 'Belum check-out'}
            />
            <Row label="Durasi" value={duration(record.durationMinutes)} />
            <Row label="Catatan" value={record.note ?? '—'} />
          </Stack>
        </Paper>

        <Paper p="lg" withBorder>
          <Title order={3} fz={16} mb="sm">
            Bukti foto
          </Title>
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
            {PHOTOS.map(({ kind, label, icon: Icon }) => {
              const photo: PhotoView | undefined = record.photos.find((item) => item.kind === kind);
              return (
                <Card key={kind} p="sm">
                  <Group gap={6} mb={6}>
                    <Icon size={14} />
                    <Text size="xs" c="dimmed">
                      {label}
                      {photo ? ` · ${bytes(photo.sizeBytes)}` : ''}
                    </Text>
                  </Group>
                  {photo ? (
                    <PhotoPreview url={photo.url} alt={`Foto ${label}`} />
                  ) : (
                    <Stack align="center" justify="center" gap={4} h={160}>
                      <IconCalendarStats size={22} opacity={0.4} />
                      <Text size="xs" c="dimmed" ta="center">
                        Tidak ada bukti {label.toLowerCase()}.
                      </Text>
                    </Stack>
                  )}
                </Card>
              );
            })}
          </SimpleGrid>
        </Paper>
      </SimpleGrid>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <Group justify="space-between">
      <Text size="sm" c="dimmed">
        {label}
      </Text>
      <Text size="sm" fw={500}>
        {value}
      </Text>
    </Group>
  );
}
