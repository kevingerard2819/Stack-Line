declare const __API_BASE_URL__: string;
export const API_BASE = __API_BASE_URL__.replace(/\/$/, "");
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
function describe(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(describe).join(" ");
  if (value && typeof value === "object")
    return Object.entries(value)
      .map(([key, val]) =>
        key === "detail" || key === "non_field_errors"
          ? describe(val)
          : `${key.replaceAll("_", " ")}: ${describe(val)}`,
      )
      .join(" ");
  return "Something went wrong. Please try again.";
}
export async function request<T>(
  path: string,
  token: string | null,
  options: RequestInit = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/api${path}`, {
      ...options,
      signal: options.signal || AbortSignal.timeout(12000),
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Token ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError(
      "Cannot reach the warehouse service. Check your connection and try again.",
      0,
    );
  }
  if (response.status === 204) return undefined as T;
  const body = await response
    .json()
    .catch(() => ({ detail: "The service returned an unexpected response." }));
  if (!response.ok) throw new ApiError(describe(body), response.status);
  return body as T;
}
