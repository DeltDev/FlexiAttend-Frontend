import { http } from './client';
import type { LoginResponse, SessionUser } from './types';

export async function login(identifier: string, password: string) {
  const { data } = await http.post<LoginResponse>('/auth/login', { identifier, password });
  return data;
}

export async function me() {
  const { data } = await http.get<SessionUser>('/auth/me');
  return data;
}

export async function logout() {
  await http.post('/auth/logout'); // 204; the token is thrown away locally
}
