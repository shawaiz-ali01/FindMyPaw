import hmac
from django.conf import settings
from rest_framework import permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from .models import PetMedicalProfile, VaccinationRecord
from .serializers import (
    PetMedicalProfileSerializer,
    PublicHealthSerializer,
    VaccinationRecordSerializer,
)
from .services import (
    PetAuthError,
    PetNotFoundError,
    PetServiceUnavailableError,
    verify_pet_ownership,
)


def _verify_owner(request, pet_id: int):
    auth_header = request.META.get('HTTP_AUTHORIZATION', '')
    try:
        pet_data = verify_pet_ownership(pet_id, auth_header)
    except PetAuthError as exc:
        return None, Response({'detail': str(exc)}, status=status.HTTP_401_UNAUTHORIZED)
    except PetNotFoundError as exc:
        return None, Response({'detail': str(exc)}, status=status.HTTP_404_NOT_FOUND)
    except PetServiceUnavailableError as exc:
        return None, Response({'detail': str(exc)}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
    return pet_data, None


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def health_check(request):
    """Simple service health endpoint."""
    return Response({'status': 'ok', 'service': 'pet_healthcare'})


@api_view(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([permissions.AllowAny])
def pet_medical_detail(request, pet_id: int):
    """Manage medical conditions, allergies, and emergency instructions for an owned pet."""
    pet_data, err = _verify_owner(request, pet_id)
    if err is not None:
        return err

    if request.method == 'GET':
        profile = PetMedicalProfile.objects.filter(pet_id=pet_id).first()
        if not profile:
            return Response(
                {
                    'id': None,
                    'pet_id': pet_id,
                    'medical_conditions': '',
                    'allergies': '',
                    'emergency_instructions': '',
                }
            )
        return Response(PetMedicalProfileSerializer(profile).data)

    if request.method == 'DELETE':
        PetMedicalProfile.objects.filter(pet_id=pet_id).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    profile = PetMedicalProfile.objects.filter(pet_id=pet_id).first()
    partial = request.method == 'PATCH'
    serializer = PetMedicalProfileSerializer(profile, data=request.data, partial=partial)
    serializer.is_valid(raise_exception=True)
    saved = serializer.save(pet_id=pet_id, owner_id=pet_data['owner'])
    return Response(
        PetMedicalProfileSerializer(saved).data,
        status=status.HTTP_201_CREATED if profile is None else status.HTTP_200_OK,
    )


@api_view(['GET', 'POST'])
@permission_classes([permissions.AllowAny])
def pet_vaccination_list(request, pet_id: int):
    """List or add vaccination records for an owned pet."""
    pet_data, err = _verify_owner(request, pet_id)
    if err is not None:
        return err

    if request.method == 'GET':
        records = VaccinationRecord.objects.filter(pet_id=pet_id)
        return Response(VaccinationRecordSerializer(records, many=True).data)

    serializer = VaccinationRecordSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    saved = serializer.save(pet_id=pet_id, owner_id=pet_data['owner'])
    return Response(VaccinationRecordSerializer(saved).data, status=status.HTTP_201_CREATED)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([permissions.AllowAny])
def vaccination_record_detail(request, record_id: int):
    """Retrieve, update, or delete a specific vaccination record after verifying ownership."""
    try:
        record = VaccinationRecord.objects.get(id=record_id)
    except VaccinationRecord.DoesNotExist:
        return Response({'detail': 'Vaccination record not found.'}, status=status.HTTP_404_NOT_FOUND)

    _, err = _verify_owner(request, record.pet_id)
    if err is not None:
        return err

    if request.method == 'GET':
        return Response(VaccinationRecordSerializer(record).data)

    if request.method == 'DELETE':
        record.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    partial = request.method == 'PATCH'
    serializer = VaccinationRecordSerializer(record, data=request.data, partial=partial)
    serializer.is_valid(raise_exception=True)
    saved = serializer.save()
    return Response(VaccinationRecordSerializer(saved).data)


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def internal_public_health(request, pet_id: int):
    """Internal service-to-service endpoint protected by X-Internal-Secret."""
    expected_secret = settings.INTERNAL_SERVICE_SECRET
    provided_secret = request.META.get('HTTP_X_INTERNAL_SECRET', '')
    if not expected_secret or not hmac.compare_digest(provided_secret, expected_secret):
        return Response(
            {'detail': 'Forbidden: invalid internal service credentials.'},
            status=status.HTTP_403_FORBIDDEN,
        )

    profile = PetMedicalProfile.objects.filter(pet_id=pet_id).first()
    if not profile:
        return Response(
            {
                'pet_id': pet_id,
                'medical_conditions': '',
                'allergies': '',
                'emergency_instructions': '',
            }
        )
    return Response(PublicHealthSerializer(profile).data)
