import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Alert, Button, Group, Loader, Paper, Select, Stack, Text, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconArrowLeft, IconUserOff } from '@tabler/icons-react';
import { employeesApi } from '../../api';
import { toApiError } from '../../api/errors';
import type { EmployeeDetail, PositionView } from '../../api/types';
import { ConfirmDialog, PageHeader } from '../../components';

/**
 * The allow-listed fields only. Deactivation is a soft delete and gets a
 * confirmation dialog, because it also closes the login.
 */
export default function EmployeeEditPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState<EmployeeDetail | null>(null);
  const [positions, setPositions] = useState<PositionView[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deactivating, setDeactivating] = useState(false);

  const form = useForm({
    initialValues: {
      fullName: '',
      email: '',
      positionId: '',
      phone: '',
      joinedAt: '',
      employmentStatus: 'ACTIVE' as 'ACTIVE' | 'INACTIVE',
    },
    validate: {
      fullName: (value) => (value.trim().length < 2 ? 'Nama minimal 2 karakter' : null),
      email: (value) => (/^\S+@\S+\.\S+$/.test(value.trim()) ? null : 'Format email tidak valid'),
      phone: (value) =>
        value.trim() && !/^[0-9+\-\s]{6,20}$/.test(value.trim())
          ? 'Nomor telepon tidak valid'
          : null,
    },
  });

  useEffect(() => {
    employeesApi
      .positions()
      .then(setPositions)
      .catch(() => setPositions([]));
  }, []);

  useEffect(() => {
    let alive = true;
    employeesApi
      .detail(id)
      .then((data) => {
        if (!alive) return;
        setEmployee(data);
        form.setValues({
          fullName: data.fullName,
          email: data.email,
          positionId: data.position?.id ?? '',
          phone: data.phone ?? '',
          joinedAt: data.joinedAt,
          employmentStatus: data.employmentStatus,
        });
      })
      .catch((failure: unknown) => {
        if (alive) setLoadError(toApiError(failure).messages.join(' '));
      });
    return () => {
      alive = false;
    };
  }, [id]);

  async function submit(values: typeof form.values) {
    if (!employee) return;
    setSaving(true);
    setFormError(null);
    try {
      await employeesApi.update(id, {
        fullName: values.fullName.trim() === employee.fullName ? undefined : values.fullName.trim(),
        email: values.email.trim() === employee.email ? undefined : values.email.trim(),
        positionId:
          values.positionId && values.positionId !== employee.position?.id
            ? values.positionId
            : undefined,
        phone: values.phone.trim() === (employee.phone ?? '') ? undefined : values.phone.trim(),
        joinedAt: values.joinedAt === employee.joinedAt ? undefined : values.joinedAt || undefined,
        employmentStatus:
          values.employmentStatus === employee.employmentStatus
            ? undefined
            : values.employmentStatus,
      });
      navigate(`/employees/${id}`, { replace: true });
    } catch (failure) {
      setFormError(toApiError(failure).messages.join(' '));
    } finally {
      setSaving(false);
    }
  }

  async function deactivate() {
    setDeactivating(true);
    setFormError(null);
    try {
      await employeesApi.deactivate(id);
      setConfirming(false);
      navigate('/employees', { replace: true });
    } catch (failure) {
      setFormError(toApiError(failure).messages.join(' '));
    } finally {
      setDeactivating(false);
    }
  }

  if (loadError) {
    return (
      <>
        <PageHeader title="Ubah karyawan" actions={<BackLink />} />
        <Alert color="red">{loadError}</Alert>
      </>
    );
  }
  if (!employee) {
    return (
      <>
        <PageHeader title="Ubah karyawan" actions={<BackLink />} />
        <Group justify="center" py="xl">
          <Loader />
        </Group>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Ubah karyawan" subtitle={employee.fullName} actions={<BackLink />} />

      <Paper p="lg" maw={560} withBorder>
        <form onSubmit={form.onSubmit(submit)} noValidate>
          <Stack>
            <TextInput label="Nama lengkap" placeholder="Nadia Putri" required {...form.getInputProps('fullName')} />
            <TextInput label="Email" placeholder="nadia.putri@dexa.co.id" required {...form.getInputProps('email')} />
            <Select
              label="Posisi"
              placeholder="Pilih posisi"
              data={positions.map((position) => ({ value: position.id, label: position.name }))}
              {...form.getInputProps('positionId')}
            />
            <TextInput label="Telepon" placeholder="081234567890" {...form.getInputProps('phone')} />
            <TextInput label="Tanggal bergabung" type="date" {...form.getInputProps('joinedAt')} />
            <Select
              label="Status kepegawaian"
              description="Nonaktif juga menutup akses login, tetapi riwayat absensi tetap ada."
              data={[
                { value: 'ACTIVE', label: 'Aktif' },
                { value: 'INACTIVE', label: 'Nonaktif' },
              ]}
              {...form.getInputProps('employmentStatus')}
            />

            {formError && (
              <Text size="sm" c="red.7" role="alert">
                {formError}
              </Text>
            )}

            <Group justify="space-between">
              <Button
                variant="light"
                color="red"
                leftSection={<IconUserOff size={16} />}
                onClick={() => setConfirming(true)}
                type="button"
                aria-label="Nonaktifkan karyawan"
              >
                Nonaktifkan
              </Button>
              <Button type="submit" loading={saving}>
                Simpan perubahan
              </Button>
            </Group>
          </Stack>
        </form>
      </Paper>

      <ConfirmDialog
        opened={confirming}
        title="Nonaktifkan karyawan?"
        description="Akun tidak dapat login lagi. Riwayat absensi dan foto tetap tersimpan."
        confirmLabel="Nonaktifkan"
        loading={deactivating}
        onConfirm={deactivate}
        onClose={() => setConfirming(false)}
      />
    </>
  );
}

function BackLink() {
  return (
    <Button
      variant="default"
      leftSection={<IconArrowLeft size={16} />}
      component={Link}
      to="/employees"
    >
      Kembali
    </Button>
  );
}
