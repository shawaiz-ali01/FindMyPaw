const API_BASE_URL =
  import.meta.env.VITE_PET_API_URL || "http://127.0.0.1:8001/api";

const TOKEN_STORAGE_KEY = "findmypaw_auth_token";

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  first_name: string;
}

export interface ApiPet {
  id: number;
  owner: number;
  name: string;
  breed: string;
  age: string;
  gender: string;
  weight: string;
  image: string;
  condition: string;
  allergy: string;
  lost: boolean;
  created_at?: string;
  updated_at?: string;
}

export type PetPayload = Omit<ApiPet, "id" | "owner" | "created_at" | "updated_at">;

export function getStoredToken(): string {
  return localStorage.getItem(TOKEN_STORAGE_KEY) || "";
}

export function setStoredToken(token: string): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

function parseErrorMessage(data: unknown, fallback: string): string {
  if (!data || typeof data !== "object") return fallback;
  const record = data as Record<string, unknown>;
  if (typeof record.detail === "string") return record.detail;
  const firstKey = Object.keys(record)[0];
  if (firstKey) {
    const val = record[firstKey];
    if (Array.isArray(val) && val.length > 0) return `${firstKey}: ${String(val[0])}`;
    if (typeof val === "string") return `${firstKey}: ${val}`;
  }
  return fallback;
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  const activeToken = token ?? getStoredToken();
  if (activeToken) {
    headers.Authorization = `Token ${activeToken}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const err = new Error(parseErrorMessage(data, `Request failed (${response.status})`)) as Error & {
      status?: number;
    };
    err.status = response.status;
    throw err;
  }
  return data as T;
}

export async function registerOwner(payload: {
  username: string;
  email?: string;
  first_name?: string;
  password: string;
}): Promise<{ token: string; user: AuthUser }> {
  const result = await apiRequest<{ token: string; user: AuthUser }>("/auth/register/", {
    method: "POST",
    body: JSON.stringify(payload),
  }, "");
  setStoredToken(result.token);
  return result;
}

export async function loginOwner(payload: {
  username: string;
  password: string;
}): Promise<{ token: string; user: AuthUser }> {
  const result = await apiRequest<{ token: string; user: AuthUser }>("/auth/login/", {
    method: "POST",
    body: JSON.stringify(payload),
  }, "");
  setStoredToken(result.token);
  return result;
}

export async function logoutOwner(): Promise<void> {
  try {
    if (getStoredToken()) {
      await apiRequest<void>("/auth/logout/", { method: "POST" });
    }
  } finally {
    setStoredToken("");
  }
}

export function fetchMe(): Promise<AuthUser> {
  return apiRequest<AuthUser>("/auth/me/");
}

export function fetchPets(): Promise<ApiPet[]> {
  return apiRequest<ApiPet[]>("/pets/");
}

export function createPet(payload: PetPayload): Promise<ApiPet> {
  return apiRequest<ApiPet>("/pets/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updatePet(id: number, payload: Partial<PetPayload>): Promise<ApiPet> {
  return apiRequest<ApiPet>(`/pets/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deletePet(id: number): Promise<void> {
  return apiRequest<void>(`/pets/${id}/`, {
    method: "DELETE",
  });
}
