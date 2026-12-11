import { http } from './client';

/**
 * The photo route needs the bearer header, so the bytes come as a blob and
 * the caller shows an object URL. The URL from the API starts with `/api`,
 * which the axios base URL already adds.
 */
export async function fetchPhotoUrl(url: string): Promise<string> {
  const { data } = await http.get<Blob>(url.replace(/^\/api/, ''), { responseType: 'blob' });
  return URL.createObjectURL(data);
}
