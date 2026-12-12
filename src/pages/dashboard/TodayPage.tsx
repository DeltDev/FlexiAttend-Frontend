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
import { IconLogin, IconRefresh } from '@tabler/icons-react';
import { attendanceApi } from '../../api';
import { toApiError } from '../../api/errors';
import type { AttendanceView } from '../../api/types';
import { PageHeader, PhotoCapture, StatusBadge } from '../../components';
import {
  CHECK_IN_CLOSE,
  CHECK_IN_OPEN,
  checkInWindow,
  formatLongDate,
  formatTime,
} from '../../lib/date';
import { duration } from '../../lib/format';
import { CheckOutCard } from './CheckOutCard';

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
  const [now, setNow] = useState(() => new Date());

  // The form follows the clock: it appears at 08:00 and leaves at 09:00
  // without a reload. The server still refuses anything outside the window.
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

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
  const checkInState = checkInWindow(now);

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
            Check-in hanya dapat dilakukan pukul {CHECK_IN_OPEN}-{CHECK_IN_CLOSE} WIB.
          </Text>

          {state === 'NOT_CHECKED_IN' && checkInState === 'BEFORE_OPEN' && (
            <Alert color="blue" variant="light">
              Check-in baru dibuka pukul {CHECK_IN_OPEN} WIB. Form akan muncul otomatis.
            </Alert>
          )}

          {state === 'NOT_CHECKED_IN' && checkInState === 'AFTER_CLOSE' && (
            <Alert color="orange" variant="light">
              Check-in sudah ditutup pukul {CHECK_IN_CLOSE} WIB. Hubungi HRD bila belum
              check-in hari ini.
            </Alert>
          )}

          {state === 'NOT_CHECKED_IN' && checkInState === 'OPEN' && (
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
            <CheckOutCard record={record} onDone={setRecord} />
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
