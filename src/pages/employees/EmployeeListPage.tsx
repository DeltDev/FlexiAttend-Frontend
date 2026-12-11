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


// Sorting is a server concern: the URL holds the order and the request sends
// it, so a reload shows the same page. The column key never reaches the SQL.
const SORT_KEYS = { name: 'fullName', email: 'email', joinedAt: 'joinedAt' } as const;
type SortColumn = keyof typeof SORT_KEYS;

export default function EmployeeListPage() {
  const [params, setParams] = useSearchParams();

  const page = Math.max(1, Number(params.get('page') ?? '1') || 1);
  const q = params.get('q') ?? '';
  const positionId = params.get('position') ?? '';
  const status = params.get('status') ?? '';

  const sortParam = params.get('sort') ?? 'fullName';
  const sortColumn = (Object.keys(SORT_KEYS) as SortColumn[]).find(
    (key) => SORT_KEYS[key] === sortParam,
  ) ?? 'name';
  const sortOrder = params.get('order') === 'desc' ? 'desc' : 'asc';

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
        sort: SORT_KEYS[sortColumn],
        order: sortOrder,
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
  }, [q, positionId, status, page, sortColumn, sortOrder]);

  function sortBy(key: string) {
    if (!(key in SORT_KEYS)) return;
    const next = sortColumn === key && sortOrder === 'asc' ? 'desc' : 'asc';
    update({ sort: SORT_KEYS[key as SortColumn], order: next, page: '1' });
  }

  const columns: Column<EmployeeView>[] = [
    {
      key: 'name',
      header: 'Nama',
      render: (row) => (
        <Link to={`/employees/${row.id}`} style={{ fontWeight: 600, color: 'inherit' }}>
          {row.fullName}
        </Link>
      ),
      sortable: true,
    },
    { key: 'email', header: 'Email', render: (row) => row.email, sortable: true },
    { key: 'position', header: 'Posisi', render: (row) => row.position?.name ?? '—' },
    { key: 'joinedAt', header: 'Bergabung', render: (row) => formatDay(row.joinedAt), sortable: true },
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
        sort={{ key: sortColumn, order: sortOrder }}
        onSort={sortBy}
      />
    </>
  );
}
