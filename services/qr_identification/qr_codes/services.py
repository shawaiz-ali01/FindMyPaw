import io
import qrcode
import requests
from django.conf import settings


class PetAuthError(Exception):
    """Raised when the caller's token is missing or rejected by Pet Management."""


class PetNotFoundError(Exception):
    """Raised when the pet does not exist or belongs to another owner."""


class PetServiceUnavailableError(Exception):
    """Raised when Pet Management Service cannot be reached."""


def verify_pet_ownership(pet_id: int, auth_header: str) -> dict:
    """Verify pet ownership via Pet Management REST API using the caller's token."""
    if not auth_header or not auth_header.strip():
        raise PetAuthError('Authentication credentials were not provided.')

    url = f'{settings.PET_MANAGEMENT_API_URL}/pets/{pet_id}/'
    try:
        resp = requests.get(
            url,
            headers={'Authorization': auth_header},
            timeout=5,
        )
    except requests.RequestException as exc:
        raise PetServiceUnavailableError('Pet Management Service is unavailable.') from exc

    if resp.status_code == 401:
        raise PetAuthError('Invalid or expired authentication token.')
    if resp.status_code in (403, 404):
        raise PetNotFoundError('Pet not found or does not belong to the current owner.')
    if resp.status_code >= 500:
        raise PetServiceUnavailableError('Pet Management Service returned an error.')

    return resp.json()


def build_qr_png_bytes(target_url: str) -> bytes:
    """Render a PNG QR code image for the given public emergency profile URL."""
    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=10,
        border=4,
    )
    qr.add_data(target_url)
    qr.make(fit=True)
    img = qr.make_image(fill_color='black', back_color='white')
    buffer = io.BytesIO()
    img.save(buffer, format='PNG')
    return buffer.getvalue()


def fetch_public_health_info(pet_id: int) -> dict | None:
    """Fetch safe public health info from Pet Healthcare Service, or None if unavailable."""
    if not settings.INTERNAL_SERVICE_SECRET:
        return None
    url = f'{settings.PET_HEALTHCARE_API_URL}/internal/pets/{pet_id}/public-health/'
    try:
        resp = requests.get(
            url,
            headers={'X-Internal-Secret': settings.INTERNAL_SERVICE_SECRET},
            timeout=3,
        )
    except requests.RequestException:
        return None
    if resp.status_code != 200:
        return None
    return resp.json()
