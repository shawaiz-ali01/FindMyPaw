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
