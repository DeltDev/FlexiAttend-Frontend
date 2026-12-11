import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Group,
  Loader,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { IconLogin, IconLogout, IconRefresh } from '@tabler/icons-react';
import { attendanceApi } from '../../api';
import { toApiError } from '../../api/errors';
import type { AttendanceView } from '../../api/types';
import { PageHeader, PhotoCapture, StatusBadge } from '../../components';
import { formatLongDate, formatTime } from '../../lib/date';
import { duration } from '../../lib/format';

/**
 * The today card. The server decides the work date and the state; this page
 * only reads it. Check-in needs a photo; check-out comes in the next story.
 */
export default function TodayPage() {
  const [record, setRecord] = useState<AttendanceView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [photo, setPhoto] = useState<File | Blob | null>(null);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setRecord(await attendanceApi.today());
      setError(null);
    } catch (failure) {
      setError(toApiError(failure).messages.join(' '));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function submitCheckIn() {
    if (!photo) {
      setActionError('Foto bukti wajib diunggah');
      return;
    }
    setSubmitting(true);
    setActionError(null);
    try {
      const result = await attendanceApi.checkIn(photo, note);
      setRecord(result);
      setPhoto(null);
      setNote('');
    } catch (failure) {
      setActionError(toApiError(failure).messages.join(' '));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <Group justify="center" py="xl">
        <Loader />
      </Group>
    );
  }
  if (error || !record) {
    return (
      <>
        <PageHeader title="Hari ini" />
        <Alert color="red">{error ?? 'Data hari ini tidak tersedia.'}</Alert>
        <Group mt="md">
          <Button
            variant="light"
            leftSection={<IconRefresh size={16} />}
            onClick={() => void load()}
          >
            Coba lagi
          </Button>
        </Group>
      </>
    );
  }

  const state = record.state;

  return (
    <>
      <PageHeader
        title="Hari ini"
        subtitle={formatLongDate(record.workDate)}
        actions={<StatusBadge value={state} />}
      />

      <SimpleGrid cols={{ base: 1, md: 3 }} spacing="md" mb="md">
        <SummaryTile label="Check-in" value={formatTime(record.checkInAt)} />
        <SummaryTile label="Check-out" value={formatTime(record.checkOutAt)} />
        <SummaryTile label="Durasi" value={duration(record.durationMinutes)} />
      </SimpleGrid>

      <Paper p="lg" withBorder maw={640}>
        <Stack>
          <Group justify="space-between">
            <Title order={3} fz={16}>
              Absensi WFH
            </Title>
            {record.status && <StatusBadge value={record.status} />}
          </Group>

          <Text size="sm" c="dimmed">
            Check-in setelah 09:00 WIB tercatat terlambat.
          </Text>

          {state === 'NOT_CHECKED_IN' && (
            <>
              <Text size="sm">Belum check-in hari ini.</Text>
              <PhotoCapture value={photo} onChange={setPhoto} error={actionError} />
              <TextInput
                label="Catatan (opsional)"
                placeholder="WFH dari rumah"
                value={note}
                onChange={(event) => setNote(event.currentTarget.value)}
              />
              <Group>
                <Button
                  leftSection={<IconLogin size={16} />}
                  loading={submitting}
                  disabled={!photo}
                  onClick={() => void submitCheckIn()}
                >
                  Check-in
                </Button>
              </Group>
              {actionError && (
                <Alert color="red" variant="light" role="alert">
                  {actionError}
                </Alert>
              )}
            </>
          )}

          {state === 'CHECKED_IN' && (
            <>
              <Alert color="blue" variant="light">
                Check-in tercatat pukul {formatTime(record.checkInAt)}. Foto check-out opsional.
              </Alert>
              <Group>
                <Button leftSection={<IconLogout size={16} />} disabled>
                  Check-out
                </Button>
              </Group>
              <Text size="xs" c="dimmed">
                Tombol check-out aktif pada langkah berikutnya.
              </Text>
            </>
          )}

          {state === 'COMPLETED' && (
            <Alert color="green" variant="light">
              Absensi hari ini selesai. Durasi kerja {duration(record.durationMinutes)}.
            </Alert>
          )}

          {record.note && (
            <Group gap={6}>
              <Text size="sm" fw={600}>
                Catatan
              </Text>
              <Text size="sm">{record.note}</Text>
            </Group>
          )}
        </Stack>
      </Paper>
    </>
  );
}

function SummaryTile({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <Text size="xs" c="dimmed">
        {label}
      </Text>
      <Text fz={24} fw={700}>
        {value}
      </Text>
    </Card>
  );
}
