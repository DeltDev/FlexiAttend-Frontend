import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
  Group,
  Loader,
  Paper,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core';
import { IconArrowLeft, IconEdit } from '@tabler/icons-react';
import { employeesApi } from '../../api';
import { toApiError } from '../../api/errors';
import type { EmployeeDetail } from '../../api/types';
import { PageHeader, StatusBadge } from '../../components';
import { formatDay } from '../../lib/date';

/** The profile plus the attendance summary for the chosen range. */
export default function EmployeeDetailPage() {
  const { id = '' } = useParams();
  const [employee, setEmployee] = useState<EmployeeDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    employeesApi
      .detail(id)
      .then((data) => {
        if (alive) setEmployee(data);
      })
      .catch((failure: unknown) => {
        if (alive) setError(toApiError(failure).messages.join(' '));
      });
    return () => {
      alive = false;
    };
  }, [id]);

  if (error) {
    return (
      <>
        <PageHeader title="Detail karyawan" actions={<BackLink />} />
        <Alert color="red">{error}</Alert>
      </>
    );
  }
  if (!employee) {
    return (
      <>
        <PageHeader title="Detail karyawan" actions={<BackLink />} />
        <Group justify="center" py="xl">
          <Loader />
        </Group>
      </>
    );
  }

  const { summary } = employee;
  const tiles = [
    { label: 'Total catatan', value: summary.totalRecords },
    { label: 'Hadir', value: summary.present },
    { label: 'Terlambat', value: summary.late },
    { label: 'Sudah check-out', value: summary.checkedOut },
  ];

  return (
    <>
      <PageHeader
        title={employee.fullName}
        subtitle={employee.position?.name ?? 'Tanpa posisi'}
        actions={
          <Group>
            <BackLink />
            <Button leftSection={<IconEdit size={16} />} component={Link} to={`/employees/${employee.id}/edit`}>
              Ubah
            </Button>
          </Group>
        }
      />

      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md" mb="md">
        <Paper p="lg" withBorder>
          <Stack gap={6}>
            <Text size="sm" c="dimmed">
              Email
            </Text>
            <Text fw={600}>{employee.email}</Text>
            <Text size="sm" c="dimmed" mt="sm">
              Telepon
            </Text>
            <Text>{employee.phone ?? '—'}</Text>
            <Text size="sm" c="dimmed" mt="sm">
              Bergabung
            </Text>
            <Text>{formatDay(employee.joinedAt)}</Text>
            <Text size="sm" c="dimmed" mt="sm">
              Status
            </Text>
            <Group gap="xs">
              <StatusBadge value={employee.employmentStatus} />
              <Text size="xs" c="dimmed">
                {employee.isActive ? 'Akun dapat login' : 'Akun tidak dapat login'}
              </Text>
            </Group>
          </Stack>
        </Paper>

        <Paper p="lg" withBorder>
          <Title order={3} fz={16} mb="xs">
            Ringkasan absensi
          </Title>
          <Text size="xs" c="dimmed" mb="md">
            {summary.from} sampai {summary.to} (zona Asia/Jakarta)
          </Text>
          {summary.totalRecords === 0 && (
            <Text size="sm" c="dimmed" mb="md">
              Belum ada catatan absensi pada periode ini.
            </Text>
          )}
          <SimpleGrid cols={2} spacing="sm">
            {tiles.map((tile) => (
              <Card key={tile.label} p="md">
                <Text size="xs" c="dimmed">
                  {tile.label}
                </Text>
                <Text fz={24} fw={700}>
                  {tile.value}
                </Text>
              </Card>
            ))}
          </SimpleGrid>
          <Group mt="md">
            <Button
              variant="default"
              component={Link}
              to={`/monitoring?employeeId=${employee.id}&from=${summary.from}&to=${summary.to}`}
            >
              Lihat di monitoring
            </Button>
          </Group>
        </Paper>
      </SimpleGrid>

      <Paper p="md" withBorder>
        <Table.ScrollContainer minWidth={320}>
          <Table>
          <Table.Tbody>
            <Table.Tr>
              <Table.Th w={200}>ID karyawan</Table.Th>
              <Table.Td>{employee.id}</Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Th>Kode posisi</Table.Th>
              <Table.Td>{employee.position?.code ?? '—'}</Table.Td>
            </Table.Tr>
          </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Paper>
    </>
  );
}

function BackLink() {
  return (
    <Button variant="default" leftSection={<IconArrowLeft size={16} />} component={Link} to="/employees">
      Kembali
    </Button>
  );
}
