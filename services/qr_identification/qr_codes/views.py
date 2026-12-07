from django.conf import settings
from django.http import HttpResponse
from rest_framework import permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from .models import PetQR
from .serializers import PetQRSerializer, PublicEmergencyProfileSerializer
from .services import (
    PetAuthError,
    PetNotFoundError,
    PetServiceUnavailableError,
    build_qr_png_bytes,
    fetch_public_health_info,
    verify_pet_ownership,
)


def _get_or_sync_qr(pet_id: int, pet_data: dict) -> PetQR:
    """Return existing PetQR or create one, syncing safe public pet fields."""
    defaults = {
        'owner_id': pet_data['owner'],
        'pet_name': pet_data.get('name', ''),
        'breed': pet_data.get('breed', ''),
        'age': pet_data.get('age', ''),
        'gender': pet_data.get('gender', ''),
        'weight': pet_data.get('weight', ''),
        'image': pet_data.get('image', ''),
        'condition': pet_data.get('condition', ''),
        'allergy': pet_data.get('allergy', ''),
        'lost': bool(pet_data.get('lost', False)),
    }
    qr_record, created = PetQR.objects.get_or_create(pet_id=pet_id, defaults=defaults)
    if not created:
        for field, value in defaults.items():
            setattr(qr_record, field, value)
        qr_record.save()
    return qr_record


def _verify_and_sync(request, pet_id: int):
    auth_header = request.META.get('HTTP_AUTHORIZATION', '')
    try:
        pet_data = verify_pet_ownership(pet_id, auth_header)
    except PetAuthError as exc:
        return None, Response({'detail': str(exc)}, status=status.HTTP_401_UNAUTHORIZED)
    except PetNotFoundError as exc:
        return None, Response({'detail': str(exc)}, status=status.HTTP_404_NOT_FOUND)
    except PetServiceUnavailableError as exc:
        return None, Response({'detail': str(exc)}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
    return _get_or_sync_qr(pet_id, pet_data), None


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def health_check(request):
    """Simple service health endpoint."""
    return Response({'status': 'ok', 'service': 'qr_identification'})


@api_view(['GET', 'POST'])
@permission_classes([permissions.AllowAny])
def pet_qr_detail(request, pet_id: int):
    """Generate (if missing) or retrieve the unique QR record for an owned pet."""
    qr_record, error_response = _verify_and_sync(request, pet_id)
    if error_response is not None:
        return error_response
    return Response(PetQRSerializer(qr_record).data)


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def pet_qr_image(request, pet_id: int):
    """Return the PNG QR code image for an owned pet."""
    qr_record, error_response = _verify_and_sync(request, pet_id)
    if error_response is not None:
        return error_response

    public_url = f'{settings.PUBLIC_FRONTEND_URL}/pet/{qr_record.qr_token}'
    png_bytes = build_qr_png_bytes(public_url)
    disposition = 'attachment' if request.query_params.get('download') == '1' else 'inline'
    response = HttpResponse(png_bytes, content_type='image/png')
    response['Content-Disposition'] = f'{disposition}; filename="findmypaw-pet-{pet_id}.png"'
    return response


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def public_qr_profile(request, qr_token: str):
    """Publicly resolve a QR token to safe emergency pet & health info without auth."""
    try:
        qr_record = PetQR.objects.get(qr_token=qr_token)
    except PetQR.DoesNotExist:
        return Response({'detail': 'QR code not found.'}, status=status.HTTP_404_NOT_FOUND)

    data = PublicEmergencyProfileSerializer(qr_record).data
    health_data = fetch_public_health_info(qr_record.pet_id)
    if health_data is not None:
        data['health_available'] = True
        data['medical_conditions'] = health_data.get('medical_conditions', '')
        data['allergies'] = health_data.get('allergies', '')
        data['emergency_instructions'] = health_data.get('emergency_instructions', '')
    else:
        data['health_available'] = False
        data['medical_conditions'] = None
        data['allergies'] = None
        data['emergency_instructions'] = None
    return Response(data)
