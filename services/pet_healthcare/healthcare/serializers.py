from rest_framework import serializers

from .models import PetMedicalProfile, VaccinationRecord


class PetMedicalProfileSerializer(serializers.ModelSerializer):
    """Serializer for owner-managed medical conditions, allergies, and emergency instructions."""

    class Meta:
        model = PetMedicalProfile
        fields = [
            'id',
            'pet_id',
            'medical_conditions',
            'allergies',
            'emergency_instructions',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'pet_id', 'created_at', 'updated_at']


class PublicHealthSerializer(serializers.ModelSerializer):
    """Safe public health fields exposed only to internal services."""

    class Meta:
        model = PetMedicalProfile
        fields = [
            'pet_id',
            'medical_conditions',
            'allergies',
            'emergency_instructions',
        ]


class VaccinationRecordSerializer(serializers.ModelSerializer):
    """Serializer for pet vaccination records with date validation."""

    class Meta:
        model = VaccinationRecord
        fields = [
            'id',
            'pet_id',
            'vaccine_name',
            'date_administered',
            'next_due_date',
            'veterinarian',
            'notes',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'pet_id', 'created_at', 'updated_at']

    def validate_vaccine_name(self, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('Vaccine name is required.')
        return cleaned

    def validate(self, attrs):
        date_administered = attrs.get(
            'date_administered',
            getattr(self.instance, 'date_administered', None),
        )
        next_due_date = attrs.get(
            'next_due_date',
            getattr(self.instance, 'next_due_date', None),
        )
        if date_administered and next_due_date and next_due_date < date_administered:
            raise serializers.ValidationError(
                {'next_due_date': 'Next due date cannot be earlier than date administered.'}
            )
        return attrs
