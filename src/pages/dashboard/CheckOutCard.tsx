import { useState } from 'react';
import { Alert, Button, Group, Stack, Text } from '@mantine/core';
import { IconLogout } from '@tabler/icons-react';
import { attendanceApi } from '../../api';
import { toApiError } from '../../api/errors';
import type { AttendanceView } from '../../api/types';
import { PhotoCapture } from '../../components';
import { formatTime } from '../../lib/date';

/**
 * The check-out block for the CHECKED_IN state. The second photo is
 * optional. The server refuses before 17:00 WIB with a 409, and that
 * message is shown as-is.
 */
export function CheckOutCard({
  record,
  onDone,
}: {
  record: AttendanceView;
  onDone: (record: AttendanceView) => void;
}) {
  const [photo, setPhoto] = useState<File | Blob | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setSubmitting(true);
    setError(null);
    try {
      onDone(await attendanceApi.checkOut(photo));
    } catch (failure) {
      setError(toApiError(failure).messages.join(' '));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Stack>
      <Alert color="sand" variant="light">
        Check-in tercatat pukul {formatTime(record.checkInAt)}. Foto check-out opsional.
        Check-out baru dapat dilakukan mulai pukul 17:00 WIB.
      </Alert>
      <PhotoCapture
        value={photo}
        onChange={setPhoto}
        label="Foto check-out (opsional)"
        error={error}
      />
      <Group>
        <Button
          leftSection={<IconLogout size={16} />}
          loading={submitting}
          onClick={() => void submit()}
        >
          Check-out
        </Button>
      </Group>
      {error && (
        <Text size="sm" c="sand.2" role="alert">
          {error}
        </Text>
      )}
    </Stack>
  );
}

