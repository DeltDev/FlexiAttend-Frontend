import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Code, Group, Modal, Paper, Select, Stack, Text, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconArrowLeft } from '@tabler/icons-react';
import { employeesApi } from '../../api';
import { toApiError } from '../../api/errors';
import type { CreatedEmployee, PositionView } from '../../api/types';
import { PageHeader } from '../../components';

/**
 * One save writes the login account and the employee profile. The temporary
 * password is shown once in this modal and cannot be read again later.
 */
export default function EmployeeCreatePage() {
  const navigate = useNavigate();
  const [positions, setPositions] = useState<PositionView[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<CreatedEmployee | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    employeesApi
      .positions()
      .then(setPositions)
      .catch(() => setPositions([]));
  }, []);

  const form = useForm({
    initialValues: {
      fullName: '',
      email: '',
      positionId: '',
      joinedAt: '',
      phone: '',
    },
    validate: {
      fullName: (value) => (value.trim().length < 2 ? 'Nama minimal 2 karakter' : null),
      email: (value) => (/^\S+@\S+\.\S+$/.test(value.trim()) ? null : 'Format email tidak valid'),
      positionId: (value) => (value ? null : 'Posisi wajib dipilih'),
    },
  });

  async function submit(values: typeof form.values) {
    setSubmitting(true);
    setFormError(null);
    try {
      const result = await employeesApi.create({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        positionId: values.positionId,
        joinedAt: values.joinedAt || undefined,
        phone: values.phone || undefined,
      });
      setCreated(result);
    } catch (failure) {
      setFormError(toApiError(failure).messages.join(' '));
    } finally {
      setSubmitting(false);
    }
  }

  const closeModal = () => {
    setCreated(null);
    navigate('/employees', { replace: true });
  };

  return (
    <>
      <PageHeader
        title="Tambah karyawan"
        subtitle="Akun login dibuat otomatis dengan password sementara."
        actions={
          <Button
            variant="default"
            leftSection={<IconArrowLeft size={16} />}
            component={Link}
            to="/employees"
          >
            Kembali
          </Button>
        }
      />

      <Paper p="lg" maw={560} withBorder>
        <form onSubmit={form.onSubmit(submit)} noValidate>
          <Stack>
            <TextInput
              label="Nama lengkap"
              placeholder="Nadia Putri"
              required
              {...form.getInputProps('fullName')}
            />
            <TextInput
              label="Email"
              placeholder="nadia.putri@dexa.co.id"
              required
              {...form.getInputProps('email')}
            />
            <Select
              label="Posisi"
              placeholder="Pilih posisi"
              required
              data={positions.map((position) => ({ value: position.id, label: position.name }))}
              {...form.getInputProps('positionId')}
            />
            <TextInput
              label="Tanggal bergabung"
              description="Kosong berarti hari ini."
              type="date"
              {...form.getInputProps('joinedAt')}
            />
            <TextInput label="Telepon" placeholder="081234567890" {...form.getInputProps('phone')} />

            {formError && (
              <Text size="sm" c="sand.2" role="alert">
                {formError}
              </Text>
            )}

            <Group justify="flex-end">
              <Button type="submit" loading={submitting}>
                Simpan
              </Button>
            </Group>
          </Stack>
        </form>
      </Paper>

      <Modal opened={created !== null} onClose={closeModal} title="Karyawan dibuat" centered>
        <Stack>
          <Text size="sm">
            Berikan password sementara ini kepada <strong>{created?.employee.fullName}</strong>.
            Password hanya tampil sekali dan tidak dapat dilihat lagi.
          </Text>
          <Code block fz="lg">
            {created?.temporaryPassword}
          </Code>
          <Text size="xs" c="dimmed">
            Karyawan dapat login dengan email {created?.user.email} dan password di atas.
          </Text>
          <Group justify="flex-end">
            <Button onClick={closeModal}>Selesai</Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
