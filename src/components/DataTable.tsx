import { Center, Group, Loader, Pagination, Paper, Table, Text, UnstyledButton } from '@mantine/core';
import { IconArrowsSort, IconSortAscending, IconSortDescending } from '@tabler/icons-react';
import type { ReactNode } from 'react';

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  align?: 'left' | 'right' | 'center';
  width?: number | string;
  /** True when the server can sort this column. Needs `onSort`. */
  sortable?: boolean;
}

export interface TableSort {
  key: string;
  order: 'asc' | 'desc';
}

interface DataTableProps<T> {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  loading?: boolean;
  error?: string | null;
  empty?: ReactNode;
  page?: number;
  totalPages?: number;
  total?: number;
  onPageChange?: (page: number) => void;
  /** The order the server applied. The table never sorts the rows itself. */
  sort?: TableSort;
  /** Emits the intent; the caller refetches with the new order. */
  onSort?: (key: string) => void;
}

/**
 * One table for every screen: loading, error, empty and populated. Sorting and
 * paging are props only, because a second local sort would disagree with the
 * server page.
 */
export function DataTable<T>({
  rows,
  columns,
  rowKey,
  loading,
  error,
  empty,
  page,
  totalPages,
  total,
  onPageChange,
  sort,
  onSort,
}: DataTableProps<T>) {
  if (loading) {
    return (
      <Center py="xl" aria-busy="true" aria-live="polite">
        <Loader size="sm" />
      </Center>
    );
  }
  if (error) {
    return (
      <Paper p="lg" withBorder>
        <Text c="sand.2" size="sm">
          {error}
        </Text>
      </Paper>
    );
  }
  if (rows.length === 0) {
    return (
      <Paper p="xl" withBorder>
        <Center>{empty ?? <Text c="dimmed">Tidak ada data.</Text>}</Center>
      </Paper>
    );
  }

  const SortIcon = sort?.order === 'asc' ? IconSortAscending : IconSortDescending;

  return (
    <>
      <Table.ScrollContainer minWidth={640}>
        <Table>
          <Table.Thead>
            <Table.Tr>
              {columns.map((column) => {
                const canSort = column.sortable && onSort;
                const active = sort?.key === column.key;
                return (
                  <Table.Th
                    key={column.key}
                    ta={column.align}
                    w={column.width}
                    aria-sort={active ? (sort?.order === 'asc' ? 'ascending' : 'descending') : undefined}
                  >
                    {canSort ? (
                      <UnstyledButton
                        onClick={() => onSort(column.key)}
                        aria-label={`Urutkan ${column.header}`}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                      >
                        {column.header}
                        {active ? (
                          <SortIcon size={14} aria-hidden />
                        ) : (
                          <IconArrowsSort size={14} opacity={0.5} aria-hidden />
                        )}
                      </UnstyledButton>
                    ) : (
                      column.header
                    )}
                  </Table.Th>
                );
              })}
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {rows.map((row) => (
              <Table.Tr key={rowKey(row)}>
                {columns.map((column) => (
                  <Table.Td key={column.key} ta={column.align}>
                    {column.render(row)}
                  </Table.Td>
                ))}
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>

      {totalPages !== undefined && totalPages > 1 && onPageChange && (
        <Group justify="space-between" mt="md">
          <Text size="xs" c="dimmed">
            {total ?? rows.length} baris
          </Text>
          <Pagination value={page ?? 1} total={totalPages} onChange={onPageChange} size="sm" />
        </Group>
      )}
    </>
  );
}
