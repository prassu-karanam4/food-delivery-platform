/**
 * Central place for API-calling logic (services/*.ts), kept separate from
 * components and Redux slices so the data layer can be swapped or mocked
 * independently.
 *
 * Each domain (auth, restaurants, orders, payments...) gets its own file
 * here in later phases, e.g. services/auth.service.ts, services/order.service.ts.
 * They will all share this base client once the backend (Phase 7) is live.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000/api";

export class ApiError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.name = "ApiError";
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
}

export async function apiClient<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, headers, ...rest } = options;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const message = await response.text().catch(() => response.statusText);
    throw new ApiError(message || "Request failed", response.status);
  }

  return response.json() as Promise<T>;
}
