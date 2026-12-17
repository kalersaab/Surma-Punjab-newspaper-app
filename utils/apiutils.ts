/**
 * Utility methods to be used for invoking API methods
 */

const hostUrl = "/api";

const AUTH_ENDPOINTS = [
  "/auth/login",
  "/auth/register",
  "/auth/email-verify",
  "/onboard/user/user-mail-verification",
];

export interface UriEndPoint {
  uri: string;
  method: string;
  version: string;
  headerProps?: Record<string, string>;
}

export interface PathParams {
  [key: string]: string | number;
}

export interface QueryParams {
  [key: string]: string | number | boolean | undefined;
}

export type BodyParams =
  | Record<string, unknown>
  | FormData
  | URLSearchParams
  | string
  | Blob
  | ArrayBuffer;

export class ApiError<Data = unknown> extends Error {
  readonly status: number;
  readonly data: Data;

  constructor(message: string, status: number, data: Data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

type UnauthorizedHandler = () => void | Promise<void>;

let handleUnauthorized: UnauthorizedHandler = () => {
  if (typeof window === 'undefined') return;
  if (
    window.location.pathname === '/admin/login' ||
    window.location.pathname === '/admin/signup'
  ) {
    return;
  }

  try {
    window.localStorage.removeItem('accessToken');
    window.localStorage.removeItem('refreshToken');
  } catch {
    // localStorage can throw when storage is blocked; continue with redirect.
  }

  window.location.assign('/admin/login');
};

/**
 * Override how unauthorized (401) responses are handled.
 *
 * Example with next-auth:
 *   setUnauthorizedHandler(() => signOut());
 */
export function setUnauthorizedHandler(handler: UnauthorizedHandler) {
  handleUnauthorized = handler;
}

const getDefaultHeaders = (): Record<string, string> => {
  const headers: Record<string, string> = { Accept: "application/json" };

  if (typeof window !== "undefined") {
    try {
      const token = window.localStorage.getItem("accessToken");
      if (token) headers.Authorization = `Bearer ${token}`;
    } catch {
      // localStorage can throw when storage is blocked; continue without a token.
    }
  }

  return headers;
};

const makeUrl = ({
  uri,
  pathParams,
  query,
  version,
  host,
}: {
  uri: string;
  pathParams?: PathParams;
  query?: QueryParams;
  version: string;
  host?: string;
}): string => {
  const path = uri
    .split("/")
    .map((segment) =>
      segment.startsWith(":")
        ? encodeURIComponent(String(pathParams?.[segment.slice(1)] ?? ""))
        : segment,
    )
    .join("/");

  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) search.append(key, String(value));
  }

  const searchString = search.toString();
  return `${host ?? hostUrl}${version}${path}${
    searchString ? `?${searchString}` : ""
  }`;
};

const parseResponse = async (response: Response): Promise<unknown> => {
  if (response.status === 204 || response.status === 205) return undefined;

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json") || contentType.includes("+json")) {
    return response.json().catch(() => undefined);
  }

  const text = await response.text();
  return text.length > 0 ? text : undefined;
};

const getErrorMessage = (data: unknown, status: number): string => {
  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;
    const message = record.message ?? record.error ?? record.detail;
    if (typeof message === "string" && message.length > 0) return message;
  }

  if (typeof data === "string" && data.length > 0) return data;
  return `Request failed with status ${status}`;
};

interface RequestInput {
  uriEndPoint: UriEndPoint;
  pathParams?: PathParams;
  query?: QueryParams;
  body?: BodyParams;
  host?: string;
  fetchProps?: RequestInit;
}

const request = async <ResponseType>({
  uriEndPoint,
  pathParams,
  query,
  body,
  host,
  fetchProps = {},
}: RequestInput): Promise<ResponseType> => {
  const method = uriEndPoint.method.toUpperCase();
  const headers = new Headers(getDefaultHeaders());

  for (const [key, value] of Object.entries(uriEndPoint.headerProps ?? {})) {
    headers.set(key, value);
  }
  new Headers(fetchProps.headers).forEach((value, key) => headers.set(key, value));

  let payload: BodyInit | undefined;
  if (body !== undefined && body !== null && method !== "GET" && method !== "HEAD") {
    if (
      typeof body === "string" ||
      (typeof FormData !== "undefined" && body instanceof FormData) ||
      (typeof URLSearchParams !== "undefined" &&
        body instanceof URLSearchParams) ||
      (typeof Blob !== "undefined" && body instanceof Blob) ||
      body instanceof ArrayBuffer
    ) {
      payload = body as BodyInit;
    } else {
      payload = JSON.stringify(body);
      if (!headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }
    }
  }

  const response = await fetch(
    makeUrl({ ...uriEndPoint, pathParams, query, host }),
    { ...fetchProps, method, headers, body: payload ?? fetchProps.body },
  );

  const data = await parseResponse(response);

  if (!response.ok) {
    if (
      response.status === 401 &&
      !AUTH_ENDPOINTS.includes(uriEndPoint.uri)
    ) {
      await handleUnauthorized();
    }

    throw new ApiError(
      getErrorMessage(data, response.status),
      response.status,
      data,
    );
  }

  return data as ResponseType;
};

export interface CallApiProps {
  uriEndPoint: UriEndPoint;
  pathParams?: PathParams;
  query?: QueryParams;
  body?: BodyParams;
  /** Override the host, e.g. for external APIs. */
  apiHostUrl?: string;
  /** Kept for backwards compatibility; mock requests use the same fetch path. */
  mock?: boolean;
  fetchProps?: RequestInit;
}

/**
 * Generic utility method that should be called when invoking any REST API.
 *
 * @param uriEndPoint - Endpoint definition (uri, method, version, headers).
 * @param pathParams - Path parameters, e.g. `{ id: "123" }` for `/users/:id`.
 * @param query - Query string parameters.
 * @param body - Request body. Objects are sent as JSON, FormData and other
 * BodyInit values are passed through untouched.
 * @param apiHostUrl - Optional host override, e.g. `https://api.example.com`.
 * @param fetchProps - Extra `fetch` options.
 * @returns Parsed response body.
 * @throws {ApiError} When the response status is not ok.
 */
export function callApi<ResponseType>({
  uriEndPoint,
  pathParams,
  query,
  body,
  apiHostUrl,
  fetchProps = {},
}: CallApiProps): Promise<ResponseType> {
  return request<ResponseType>({
    uriEndPoint,
    pathParams,
    query,
    body,
    host: apiHostUrl,
    fetchProps,
  });
}