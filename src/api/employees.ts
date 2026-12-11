import { http } from './client';
import type {
  CreatedEmployee,
  EmployeeDetail,
  EmployeeView,
  Page,
  PositionView,
} from './types';

export interface EmployeeQuery {
  search?: string;
  positionId?: string;
  status?: 'ACTIVE' | 'INACTIVE';
  sort?: 'fullName' | 'email' | 'joinedAt' | 'createdAt';
  order?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface EmployeeInput {
  fullName: string;
  email: string;
  positionId: string;
  joinedAt?: string;
  phone?: string;
  employmentStatus?: 'ACTIVE' | 'INACTIVE';
}

/** GET /employees (US-3.1): all filtering and paging happen on the server. */
export async function list(query: EmployeeQuery): Promise<Page<EmployeeView>> {
  const { data } = await http.get<Page<EmployeeView>>('/employees', { params: query });
  return data;
}

/** GET /positions (US-3.1): read-only reference data. */
export async function positions(): Promise<PositionView[]> {
  const { data } = await http.get<PositionView[]>('/positions');
  return data;
}

/** POST /employees (US-3.2): the temporary password appears in this answer only. */
export async function create(input: EmployeeInput): Promise<CreatedEmployee> {
  const { data } = await http.post<CreatedEmployee>('/employees', input);
  return data;
}

/** GET /employees/:id (US-3.4). */
export async function detail(
  id: string,
  range?: { from?: string; to?: string },
): Promise<EmployeeDetail> {
  const { data } = await http.get<EmployeeDetail>(`/employees/${id}`, { params: range });
  return data;
}

/** PUT /employees/:id (US-3.3). */
export async function update(id: string, input: Partial<EmployeeInput>): Promise<EmployeeDetail> {
  const { data } = await http.put<EmployeeDetail>(`/employees/${id}`, input);
  return data;
}

/** DELETE /employees/:id (US-3.3): a deactivation, not a delete. */
export async function deactivate(id: string): Promise<void> {
  await http.delete(`/employees/${id}`);
}
