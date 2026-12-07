import { getStoredToken } from "./petManagement";

const HEALTHCARE_API_BASE_URL =
  import.meta.env.VITE_HEALTHCARE_API_URL || "http://127.0.0.1:8003/api";

export interface PetMedicalProfile {
  id: number | null;
  pet_id: number;
  medical_conditions: string;
  allergies: string;
  emergency_instructions: string;
  created_at?: string;
  updated_at?: string;
}

export interface VaccinationRecord {
  id: number;
  pet_id: number;
  vaccine_name: string;
  date_administered: string;
  next_due_date: string;
  veterinarian: string;
  notes: string;
  created_at?: string;
  updated_at?: string;
}

export type VaccinationPayload = {
  vaccine_name: string;
  date_administered: string;
  next_due_date: string;
  veterinarian?: string;
  notes?: string;
};

function parseError(data: unknown, fallback: string): string {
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

async function healthcareRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const response = await fetch(`${HEALTHCARE_API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Token ${token}` } : {}),
      ...(options.headers as Record<string, string> | undefined),
    },
  });
  if (response.status === 204) {
    return undefined as T;
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(parseError(data, `Request failed (${response.status})`));
  }
  return data as T;
}

export function fetchMedicalProfile(petId: number): Promise<PetMedicalProfile> {
  return healthcareRequest<PetMedicalProfile>(`/pets/${petId}/medical/`);
}

export function saveMedicalProfile(
  petId: number,
  payload: {
    medical_conditions: string;
    allergies: string;
    emergency_instructions: string;
  },
): Promise<PetMedicalProfile> {
  return healthcareRequest<PetMedicalProfile>(`/pets/${petId}/medical/`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteMedicalProfile(petId: number): Promise<void> {
  return healthcareRequest<void>(`/pets/${petId}/medical/`, {
    method: "DELETE",
  });
}

export function fetchVaccinations(petId: number): Promise<VaccinationRecord[]> {
  return healthcareRequest<VaccinationRecord[]>(`/pets/${petId}/vaccinations/`);
}

export function createVaccination(
  petId: number,
  payload: VaccinationPayload,
): Promise<VaccinationRecord> {
  return healthcareRequest<VaccinationRecord>(`/pets/${petId}/vaccinations/`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateVaccination(
  recordId: number,
  payload: Partial<VaccinationPayload>,
): Promise<VaccinationRecord> {
  return healthcareRequest<VaccinationRecord>(`/vaccinations/${recordId}/`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteVaccination(recordId: number): Promise<void> {
  return healthcareRequest<void>(`/vaccinations/${recordId}/`, {
    method: "DELETE",
  });
}
