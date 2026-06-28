export type ApiRequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  headers?: Record<string, string>;
  body?: unknown;
};

export type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
};

export const apiClient = async <T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<ApiResponse<T>> => {
  const requestOptions = {
    method: options.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  };

  // TODO: Replace this stub with a real HTTP request implementation.
  return {
    success: true,
    data: undefined,
    error: undefined,
    request: requestOptions,
  } as ApiResponse<T> & { request: typeof requestOptions };
};

export const fetchListings = async () => {
  return apiClient("/api/listings", { method: "GET" });
};

export const createListing = async (payload: unknown) => {
  return apiClient("/api/listings", { method: "POST", body: payload });
};
