import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantineProvider } from '@mantine/core';
import { DataTable, type Column } from './DataTable';

interface Row {
  id: string;
  name: string;
}

const columns: Column<Row>[] = [
  { key: 'name', header: 'Nama', render: (row) => row.name },
  { key: 'id', header: 'ID', render: (row) => row.id, align: 'right' },
];

function renderTable(props: Partial<Parameters<typeof DataTable<Row>>[0]>) {
  return render(
    <MantineProvider>
      <DataTable<Row>
        rows={props.rows ?? []}
        columns={props.columns ?? columns}
        rowKey={(row) => row.id}
        loading={props.loading}
        error={props.error}
        empty={props.empty}
        page={props.page}
        totalPages={props.totalPages}
        total={props.total}
        onPageChange={props.onPageChange}
      />
    </MantineProvider>,
  );
}

describe('DataTable', () => {
  it('shows the loader and no rows while loading', () => {
    renderTable({ rows: [{ id: '1', name: 'Budi' }], loading: true });
    expect(screen.queryByText('Budi')).not.toBeInTheDocument();
    expect(document.querySelector('[aria-busy="true"]')).not.toBeNull();
  });

  it('shows the error text and no rows on error', () => {
    renderTable({ rows: [{ id: '1', name: 'Budi' }], error: 'Server error' });
    expect(screen.getByText('Server error')).toBeInTheDocument();
    expect(screen.queryByText('Budi')).not.toBeInTheDocument();
  });

  it('shows the default empty text when there are no rows', () => {
    renderTable({ rows: [] });
    expect(screen.getByText('Tidak ada data.')).toBeInTheDocument();
  });

  it('shows a custom empty node when given', () => {
    renderTable({ rows: [], empty: <span>Nothing here</span> });
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
  });

  it('renders the headers and one row per record', () => {
    renderTable({
      rows: [
        { id: '1', name: 'Budi' },
        { id: '2', name: 'Nadia' },
      ],
    });
    expect(screen.getByText('Nama')).toBeInTheDocument();
    expect(screen.getByText('Budi')).toBeInTheDocument();
    expect(screen.getByText('Nadia')).toBeInTheDocument();
  });

  it('shows the pager only when there is more than one page', () => {
    const { rerender } = renderTable({
      rows: [{ id: '1', name: 'Budi' }],
      page: 1,
      totalPages: 1,
      total: 1,
      onPageChange: vi.fn(),
    });
    expect(screen.queryByText('1 baris')).not.toBeInTheDocument();

    rerender(
      <MantineProvider>
        <DataTable<Row>
          rows={[{ id: '1', name: 'Budi' }]}
          columns={columns}
          rowKey={(row) => row.id}
          page={1}
          totalPages={3}
          total={41}
          onPageChange={vi.fn()}
        />
      </MantineProvider>,
    );
    expect(screen.getByText('41 baris')).toBeInTheDocument();
  });

  it('calls onPageChange when the next page is clicked', async () => {
    const onPageChange = vi.fn();
    renderTable({
      rows: [{ id: '1', name: 'Budi' }],
      page: 1,
      totalPages: 3,
      total: 41,
      onPageChange,
    });

    await userEvent.click(screen.getByText('2'));

    expect(onPageChange).toHaveBeenCalledWith(2);
  });
});
