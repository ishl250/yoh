// Access tokens are kept strictly in JavaScript memory (never localStorage/sessionStorage).
let memoryAccessToken: string | null = null;

export function setAccessToken(token: string | null) {
  memoryAccessToken = token;
}

export function getAccessToken(): string | null {
  return memoryAccessToken;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  skipRefresh?: boolean;
}

async function rawFetch(path: string, options: RequestOptions = {}) {
  const headers: Record<string, string> = {
    'X-Requested-With': 'DYEOTHS-App',
  };
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (memoryAccessToken) {
    headers['Authorization'] = `Bearer ${memoryAccessToken}`;
  }
  return fetch(`/api/v1${path}`, {
    method: options.method || 'GET',
    headers,
    credentials: 'include',
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
}

export async function apiRequest<T = any>(path: string, options: RequestOptions = {}): Promise<T> {
  let res = await rawFetch(path, options);

  if (res.status === 401 && !options.skipRefresh && !path.startsWith('/auth/')) {
    const refreshRes = await rawFetch('/auth/refresh', { method: 'POST', skipRefresh: true });
    if (refreshRes.ok) {
      const json = await refreshRes.json();
      if (json?.data?.accessToken) {
        setAccessToken(json.data.accessToken);
        res = await rawFetch(path, { ...options, skipRefresh: true });
      }
    }
  }

  let json: any = null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    json = await res.json();
  }

  if (!res.ok) {
    throw new ApiError(json?.message || `Request failed (${res.status})`, res.status);
  }
  return (json?.data !== undefined ? json.data : json) as T;
}

export async function downloadAuthenticatedCsv(path: string, filename: string) {
  const res = await rawFetch(path, { method: 'GET' });
  if (!res.ok) throw new ApiError('Unable to export CSV report.', res.status);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
