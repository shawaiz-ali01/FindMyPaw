from django.conf import settings
from django.db import models


class Pet(models.Model):
    """Pet profile owned by an authenticated user."""

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='pets',
    )
    name = models.CharField(max_length=100)
    breed = models.CharField(max_length=100)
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
        return f'{self.name} ({self.breed})'
