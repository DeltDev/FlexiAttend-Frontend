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

/** All filtering and paging happen on the server. */
export async function list(query: EmployeeQuery): Promise<Page<EmployeeView>> {
  const { data } = await http.get<Page<EmployeeView>>('/employees', { params: query });
  return data;
}

/** Read-only reference data for the filter and the forms. */
export async function positions(): Promise<PositionView[]> {
  const { data } = await http.get<PositionView[]>('/positions');
  return data;
}

/** The temporary password appears in this answer only. */
export async function create(input: EmployeeInput): Promise<CreatedEmployee> {
  const { data } = await http.post<CreatedEmployee>('/employees', input);
  return data;
}

/** One employee, with the attendance summary for the range. */
export async function detail(
  id: string,
  range?: { from?: string; to?: string },
): Promise<EmployeeDetail> {
  const { data } = await http.get<EmployeeDetail>(`/employees/${id}`, { params: range });
  return data;
}

/** Updates the profile; an e-mail or status change also writes the login. */
export async function update(id: string, input: Partial<EmployeeInput>): Promise<EmployeeDetail> {
  const { data } = await http.put<EmployeeDetail>(`/employees/${id}`, input);
  return data;
}

/** Deactivates the account. This is not a delete: the history stays. */
export async function deactivate(id: string): Promise<void> {
  await http.delete(`/employees/${id}`);
}
