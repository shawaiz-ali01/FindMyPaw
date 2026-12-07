from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from .models import Pet

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """Minimal public representation of the authenticated owner."""

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name']


class RegisterSerializer(serializers.ModelSerializer):
    """Serializer for creating a new pet owner account."""

    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ['username', 'email', 'first_name', 'password']

    def validate_password(self, value: str) -> str:
        validate_password(value)
        return value

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            first_name=validated_data.get('first_name', ''),
            password=validated_data['password'],
        )


class PetSerializer(serializers.ModelSerializer):
    """Serializer for owner-scoped Pet CRUD operations."""

    class Meta:
        model = Pet
        fields = [
            'id',
            'owner',
            'name',
            'breed',
            'age',
            'gender',
            'weight',
            'image',
            'condition',
            'allergy',
            'lost',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'owner', 'created_at', 'updated_at']
