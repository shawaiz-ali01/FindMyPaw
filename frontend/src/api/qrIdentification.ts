import { getStoredToken } from "./petManagement";

const QR_API_BASE_URL =
  import.meta.env.VITE_QR_API_URL || "http://127.0.0.1:8002/api";

export interface PetQRMetadata {
  pet_id: number;
  qr_token: string;
  public_url: string;
  image_url: string;
  created_at: string;
  updated_at: string;
}

export interface PublicEmergencyProfile {
  qr_token: string;
  name: string;
  breed: string;
  age: string;
  gender: string;
  weight: string;
  image: string;
  condition: string;
  allergy: string;
  lost: boolean;
  health_available?: boolean;
  medical_conditions?: string | null;
  allergies?: string | null;
  emergency_instructions?: string | null;
}

export async function generateOrGetPetQR(petId: number): Promise<PetQRMetadata> {
  const token = getStoredToken();
  const response = await fetch(`${QR_API_BASE_URL}/qr/pets/${petId}/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Token ${token}` } : {}),
    },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.detail || `Failed to generate QR (${response.status})`);
  }
  return data as PetQRMetadata;
}

export async function fetchPetQRImageBlob(
  petId: number,
  download = false,
): Promise<Blob> {
  const token = getStoredToken();
  const suffix = download ? "?download=1" : "";
  const response = await fetch(`${QR_API_BASE_URL}/qr/image/${petId}/${suffix}`, {
    headers: token ? { Authorization: `Token ${token}` } : {},
  });
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.detail || `Failed to load QR image (${response.status})`);
  }
  return response.blob();
}

export async function fetchPublicEmergencyProfile(
  qrToken: string,
): Promise<PublicEmergencyProfile> {
  const response = await fetch(
    `${QR_API_BASE_URL}/qr/public/${encodeURIComponent(qrToken)}/`,
  );
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const err = new Error(data?.detail || "Emergency profile not found.") as Error & {
      status?: number;
    };
    err.status = response.status;
    throw err;
  }
  return data as PublicEmergencyProfile;
}
