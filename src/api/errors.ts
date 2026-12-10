// The API always sends message as an ARRAY (US-1.3). One helper, used
// by every call, turns it into the one sentence the toast shows.
// Explicit fields, not constructor parameter properties: tsconfig has
// `erasableSyntaxOnly`, which rejects them.
export class ApiError extends Error {
  status: number;
  messages: string[];
  path?: string;

  constructor(status: number, messages: string[], path?: string) {
    super(messages[0] ?? 'Terjadi kesalahan');
    this.name = 'ApiError';
    this.status = status;
    this.messages = messages;
    this.path = path;
  }
}

interface ErrorShape {
  response?: { status?: number; data?: { message?: unknown; path?: string } };
  message?: string;
}

export function toApiError(error: unknown): ApiError {
  // The axios interceptor already rejects with ApiError; keep it intact so the
  // status and the API sentence survive the second pass.
  if (error instanceof ApiError) return error;

  const anyErr = error as ErrorShape;
  const data = anyErr?.response?.data;
  const status = anyErr?.response?.status ?? 0;

  if (data?.message) {
    const messages = Array.isArray(data.message) ? data.message.map(String) : [String(data.message)];
    return new ApiError(status, messages, data.path);
  }
  if (status === 0) return new ApiError(0, ['Tidak dapat menghubungi server']);
  return new ApiError(status, [anyErr?.message ?? 'Terjadi kesalahan']);
}
