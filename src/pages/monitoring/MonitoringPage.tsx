import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button, Card, Group, Paper, Select, SimpleGrid, Stack, Text, TextInput } from '@mantine/core';
import { attendanceApi, employeesApi } from '../../api';
import { toApiError } from '../../api/errors';
import type { AttendanceStatus, AttendanceView, DailySummary, EmployeeView, Page } from '../../api/types';
import { DataTable, EmptyState, PageHeader, StatusBadge, type Column } from '../../components';
import { formatDay, formatTime, jakartaDate } from '../../lib/date';
import { duration } from '../../lib/format';

/**
 * The HRD table and the tiles for the same day. Both numbers come from the
 * server; the browser never recomputes a total.
 */
export default function MonitoringPage() {
  const [params, setParams] = useSearchParams();
  const from = params.get('from') ?? jakartaDate();
  const to = params.get('to') ?? from;
  const status = params.get('status') ?? '';
  const employeeId = params.get('employeeId') ?? '';
  const page = Math.max(1, Number(params.get('page')) || 1);

  const [result, setResult] = useState<Page<AttendanceView> | null>(null);
  const [summary, setSummary] = useState<DailySummary | null>(null);
  const [employees, setEmployees] = useState<EmployeeView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Every filter change resets to page one, so a page three never goes empty.
  function update(next: Record<string, string>) {
    const merged = new URLSearchParams(params);
    for (const [key, value] of Object.entries(next)) {
      if (value) merged.set(key, value);
      else merged.delete(key);
    }
    if (!('page' in next)) merged.delete('page');
    setParams(merged, { replace: true });
  }

  useEffect(() => {
    employeesApi
      .list({ limit: 100, page: 1, sort: 'fullName', order: 'asc' })
      .then((data) => setEmployees(data.data))
      .catch(() => setEmployees([]));
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    attendanceApi
      .monitoringList({
        from,
        to,
        status: status === 'PRESENT' || status === 'LATE' ? (status as AttendanceStatus) : undefined,
        employeeId: employeeId || undefined,
        page,
        limit: 20,
        sort: 'workDate',
        order: 'desc',
      })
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
  }, [from, to, status, employeeId, page]);

  useEffect(() => {
    let alive = true;
    attendanceApi
      .summary(to)
      .then((data) => {
        if (alive) setSummary(data);
      })
      .catch(() => {
        if (alive) setSummary(null);
      });
    return () => {
      alive = false;
    };
  }, [to]);

  const back = params.toString() ? `?${params.toString()}` : '';

  const columns: Column<AttendanceView>[] = [
    { key: 'date', header: 'Tanggal', render: (row) => formatDay(row.workDate) },
    {
      key: 'employee',
      header: 'Karyawan',
      render: (row) => (
        <Stack gap={0}>
          <Text size="sm" fw={600}>
            {row.employee?.fullName ?? '—'}
          </Text>
          <Text size="xs" c="dimmed">
            {row.employee?.position ?? ''}
          </Text>
        </Stack>
      ),
    },
    { key: 'in', header: 'Check-in', render: (row) => formatTime(row.checkInAt) },
    { key: 'out', header: 'Check-out', render: (row) => formatTime(row.checkOutAt) },
    { key: 'duration', header: 'Durasi', render: (row) => duration(row.durationMinutes) },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (row.status ? <StatusBadge value={row.status} /> : '—'),
    },
    {
      key: 'detail',
      header: '',
      render: (row) =>
        row.id ? (
          <Button size="compact-sm" variant="light" component={Link} to={`/monitoring/${row.id}${back}`}>
            Detail
          </Button>
        ) : null,
    },
  ];

  return (
    <>
      <PageHeader title="Monitoring Absensi" subtitle="Data absensi seluruh karyawan, hanya baca." />

      <SimpleGrid cols={{ base: 2, md: 4 }} spacing="md" mb="md">
        <Tile label="Hadir" value={summary?.present} />
        <Tile label="Terlambat" value={summary?.late} />
        <Tile label="Belum check-in" value={summary?.notCheckedIn} />
        <Tile label="Karyawan aktif" value={summary?.totalEmployees} />
      </SimpleGrid>

      <Paper p="md" mb="md" withBorder>
        <Group align="flex-end" grow>
          <TextInput
            label="Dari"
            type="date"
            value={from}
            onChange={(event) => update({ from: event.currentTarget.value, to: event.currentTarget.value })}
          />
          <TextInput
            label="Sampai"
            type="date"
            value={to}
            onChange={(event) => update({ to: event.currentTarget.value })}
          />
          <Select
            label="Karyawan"
            placeholder="Semua karyawan"
            searchable
            clearable
            data={employees.map((employee) => ({ value: employee.id, label: employee.fullName }))}
            value={employeeId || null}
            onChange={(value) => update({ employeeId: value ?? '' })}
          />
          <Select
            label="Status"
            placeholder="Semua status"
            clearable
            data={[
              { value: 'PRESENT', label: 'Hadir' },
              { value: 'LATE', label: 'Terlambat' },
            ]}
            value={status || null}
            onChange={(value) => update({ status: value ?? '' })}
          />
        </Group>
        <Group justify="space-between" mt="sm">
          <Text size="xs" c="dimmed">
            Ringkasan di atas adalah data tanggal {formatDay(to)}.
          </Text>
          <Button size="compact-sm" variant="subtle" onClick={() => setParams({}, { replace: true })}>
            Reset
          </Button>
        </Group>
      </Paper>

      <DataTable
        rows={result?.data ?? []}
        columns={columns}
        rowKey={(row) => row.id ?? ''}
        loading={loading}
        error={error}
        empty={<EmptyState title="Tidak ada absensi" description="Tidak ada absensi pada filter ini." />}
        page={page}
        totalPages={result?.meta.totalPages}
        total={result?.meta.total}
        onPageChange={(next) => update({ page: String(next) })}
      />
    </>
  );
}

function Tile({ label, value }: { label: string; value: number | undefined }) {
  return (
    <Card>
      <Text size="xs" c="dimmed">
        {label}
      </Text>
      <Text fz={28} fw={700}>
        {value ?? '—'}
      </Text>
    </Card>
  );
}
