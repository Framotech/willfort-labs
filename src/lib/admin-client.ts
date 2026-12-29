export async function readApiError(res: Response, fallback: string): Promise<string> {
  try {
    const data = (await res.json()) as { error?: unknown; message?: unknown };
    if (typeof data.error === 'string' && data.error.trim().length > 0) {
      return data.error;
    }
    if (typeof data.message === 'string' && data.message.trim().length > 0) {
      return data.message;
    }
  } catch {
    // Response body is not JSON; fall back to HTTP status message.
  }
  return `${fallback} (HTTP ${res.status})`;
}

export async function parseApiJson<T>(res: Response, fallbackError: string): Promise<T> {
  if (!res.ok) {
    throw new Error(await readApiError(res, fallbackError));
  }
  return (await res.json()) as T;
}
