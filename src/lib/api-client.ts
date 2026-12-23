export class ApiClientError extends Error {
  status: number;
  details?: Record<string, string>;

  constructor(status: number, message: string, details?: Record<string, string>) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.details = details;
  }
}

export async function apiRequest<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const headers = new Headers(options?.headers);
  if (options?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let res = await fetch(url, {
    ...options,
    headers,
    credentials: "include",
    cache: "no-store",
  });

  // Automatically attempt one silent refresh if an access token expired (60 min -> 7 day refresh token)
  const isAuthEndpoint =
    url.startsWith("/api/auth/login") ||
    url.startsWith("/api/auth/signup") ||
    url.startsWith("/api/auth/verify") ||
    url.startsWith("/api/auth/refresh") ||
    url.startsWith("/api/auth/logout") ||
    url.startsWith("/api/auth/forgot-password") ||
    url.startsWith("/api/auth/reset-password");

  if (res.status === 401 && !isAuthEndpoint) {
    const refreshRes = await fetch("/api/auth/refresh", {
      method: "POST",
      credentials: "include",
      cache: "no-store",
    });
    if (refreshRes.ok) {
      res = await fetch(url, {
        ...options,
        headers,
        credentials: "include",
        cache: "no-store",
      });
    }
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiClientError(
      res.status,
      (data && typeof data.error === "string" && data.error) ||
        `Request failed (${res.status})`,
      data?.details && typeof data.details === "object" ? data.details : undefined
    );
  }

  return data as T;
}
