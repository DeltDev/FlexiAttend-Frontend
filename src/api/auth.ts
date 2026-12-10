import { http } from './client';
import type { LoginResponse, MeView } from './types';
import type { SessionUser } from './types';

export async function login(identifier: string, password: string) {
  const { data } = await http.post<LoginResponse>('/auth/login', { identifier, password });
  return data;
}

export async function me() {
  const { data } = await http.get<MeView>('/auth/me');
  return data;
}

/** /auth/me carries the employee profile; the shell reads the login shape. */
export function toSessionUser(profile: MeView): SessionUser {
  return {
    id: profile.id,
    email: profile.email,
    role: profile.role,
    employeeId: profile.employee?.id ?? null,
    fullName: profile.employee?.fullName ?? null,
  };
}

export async function logout() {
  await http.post('/auth/logout'); // 204; the token is thrown away locally
}
