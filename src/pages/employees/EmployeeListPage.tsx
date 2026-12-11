import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button, Group, Paper, Select, SimpleGrid, Stack, TextInput } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { IconPlus, IconSearch } from '@tabler/icons-react';
import { employeesApi } from '../../api';
import { toApiError } from '../../api/errors';
import type { EmployeeView, Page, PositionView } from '../../api/types';
import { DataTable, PageHeader, StatusBadge, type Column } from '../../components';
import { formatDay } from '../../lib/date';


export default function EmployeeListPage() {
  const [params, setParams] = useSearchParams();

  const page = Math.max(1, Number(params.get('page') ?? '1') || 1);
  const q = params.get('q') ?? '';
  const positionId = params.get('position') ?? '';
  const status = params.get('status') ?? '';

  const [search, setSearch] = useState(q);
  const [debouncedSearch] = useDebouncedValue(search, 350);

  const [positions, setPositions] = useState<PositionView[]>([]);
  const [result, setResult] = useState<Page<EmployeeView> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  function update(next: Record<string, string>) {
    const merged = new URLSearchParams(params);
    for (const [key, value] of Object.entries(next)) {
      if (value) merged.set(key, value);
      else merged.delete(key);
    }
    setParams(merged, { replace: true });
  }

  // Debounced text lands in the URL; the request reads only the URL.
  useEffect(() => {
    if (debouncedSearch === q) return;
    update({ q: debouncedSearch, page: '1' });
  }, [debouncedSearch, q]);

  useEffect(() => {
    employeesApi.positions().then(setPositions).catch(() => setPositions([]));
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    employeesApi
      .list({
        search: q || undefined,
        positionId: positionId || undefined,
        status: status === 'ACTIVE' || status === 'INACTIVE' ? status : undefined,
        page,
        limit: 20,
        sort: 'fullName',
        order: 'asc',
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
  }, [q, positionId, status, page]);

  const columns: Column<EmployeeView>[] = [
    {
      key: 'name',
      header: 'Nama',
      render: (row) => (
        <Link to={`/employees/${row.id}`} style={{ fontWeight: 600, color: 'inherit' }}>
          {row.fullName}
        </Link>
      ),
    },
    { key: 'email', header: 'Email', render: (row) => row.email },
    { key: 'position', header: 'Posisi', render: (row) => row.position?.name ?? '—' },
    { key: 'joinedAt', header: 'Bergabung', render: (row) => formatDay(row.joinedAt) },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge value={row.employmentStatus} />,
    },
  ];

  return (
    <>
      <PageHeader
        title="Data Karyawan"
        subtitle="Cari, filter, dan kelola data karyawan."
        actions={
          <Button leftSection={<IconPlus size={16} />} component={Link} to="/employees/new">
            Tambah karyawan
          </Button>
        }
      />

      <Paper p="md" mb="md" withBorder>
        <Stack gap="sm">
          <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="sm">
            <TextInput
              label="Cari"
              placeholder="Nama atau email"
              leftSection={<IconSearch size={16} />}
              value={search}
              onChange={(event) => setSearch(event.currentTarget.value)}
            />
            <Select
              label="Posisi"
              placeholder="Semua posisi"
              clearable
              data={positions.map((position) => ({ value: position.id, label: position.name }))}
              value={positionId || null}
              onChange={(value) => update({ position: value ?? '', page: '1' })}
            />
            <Select
              label="Status"
              placeholder="Semua status"
              clearable
              data={[
                { value: 'ACTIVE', label: 'Aktif' },
                { value: 'INACTIVE', label: 'Nonaktif' },
              ]}
              value={status || null}
              onChange={(value) => update({ status: value ?? '', page: '1' })}
            />
          </SimpleGrid>
          {(q || positionId || status) && (
            <Group>
              <Button
                variant="default"
                size="xs"
                onClick={() => {
                  setSearch('');
                  setParams(new URLSearchParams(), { replace: true });
                }}
              >
                Hapus filter
              </Button>
            </Group>
          )}
        </Stack>
      </Paper>

      <DataTable
        rows={result?.data ?? []}
        columns={columns}
        rowKey={(row) => row.id}
        loading={loading}
        error={error}
        empty={<span>Tidak ada karyawan yang cocok dengan filter ini.</span>}
        page={result?.meta.page ?? page}
        totalPages={result?.meta.totalPages}
        total={result?.meta.total}
        onPageChange={(next) => update({ page: String(next) })}
      />
    </>
  );
}
