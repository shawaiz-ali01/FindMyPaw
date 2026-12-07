from django.conf import settings
from rest_framework import serializers

from .models import PetQR


class PetQRSerializer(serializers.ModelSerializer):
    """Authenticated QR metadata response for the pet owner."""

    public_url = serializers.SerializerMethodField()
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = PetQR
        fields = [
            'pet_id',
            'qr_token',
            'public_url',
            'image_url',
            'created_at',
            'updated_at',
        ]

    def get_public_url(self, obj: PetQR) -> str:
        return f'{settings.PUBLIC_FRONTEND_URL}/pet/{obj.qr_token}'

    def get_image_url(self, obj: PetQR) -> str:
        return f'/api/qr/image/{obj.pet_id}/'


class PublicEmergencyProfileSerializer(serializers.ModelSerializer):
    """Safe public emergency profile exposed to finders without authentication."""

    name = serializers.CharField(source='pet_name')

    class Meta:
        model = PetQR
        fields = [
            'qr_token',
            'name',
            'breed',
            'age',
            'gender',
            'weight',
            'image',
            'condition',
            'allergy',
            'lost',
        ]
