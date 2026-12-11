import { Center, Group, Loader, Pagination, Paper, Table, Text } from '@mantine/core';
import type { ReactNode } from 'react';

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  align?: 'left' | 'right' | 'center';
  width?: number | string;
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
}

/**
 * One table for every screen (US-6.2): loading, error, empty and populated.
 * The states are a prop, so no page invents its own spinner.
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

  return (
    <>
      <Table.ScrollContainer minWidth={640}>
        <Table>
          <Table.Thead>
            <Table.Tr>
              {columns.map((column) => (
                <Table.Th key={column.key} ta={column.align} w={column.width}>
                  {column.header}
                </Table.Th>
              ))}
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
