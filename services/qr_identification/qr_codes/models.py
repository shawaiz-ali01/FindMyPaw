import secrets
from django.db import models


def generate_qr_token() -> str:
    """Generate an unpredictable URL-safe public token for a pet QR tag."""
    return secrets.token_urlsafe(24)


class PetQR(models.Model):
    """Stores a unique, unpredictable QR token and safe public snapshot for a pet."""

    pet_id = models.PositiveIntegerField(unique=True)
    owner_id = models.PositiveIntegerField()
    qr_token = models.CharField(
        max_length=64,
        unique=True,
        db_index=True,
        default=generate_qr_token,
    )
    pet_name = models.CharField(max_length=100)
    breed = models.CharField(max_length=100, blank=True, default='')
    age = models.CharField(max_length=50, blank=True, default='')
    gender = models.CharField(max_length=30, blank=True, default='')
    weight = models.CharField(max_length=30, blank=True, default='')
    image = models.TextField(blank=True, default='')
    condition = models.TextField(blank=True, default='')
    allergy = models.TextField(blank=True, default='')
    lost = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at', 'id']

    def __str__(self) -> str:
        return f'PetQR(pet_id={self.pet_id}, token={self.qr_token[:8]}...)'
