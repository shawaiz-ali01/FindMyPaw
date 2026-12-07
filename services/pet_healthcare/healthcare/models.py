from django.db import models


class PetMedicalProfile(models.Model):
    """Stores medical conditions, allergies, and emergency instructions for a pet."""

    pet_id = models.PositiveIntegerField(unique=True)
    owner_id = models.PositiveIntegerField()
    medical_conditions = models.TextField(blank=True, default='')
    allergies = models.TextField(blank=True, default='')
    emergency_instructions = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at', 'id']

    def __str__(self) -> str:
        return f'PetMedicalProfile(pet_id={self.pet_id})'


class VaccinationRecord(models.Model):
    """Stores a vaccination entry for a pet."""

    pet_id = models.PositiveIntegerField(db_index=True)
    owner_id = models.PositiveIntegerField()
    vaccine_name = models.CharField(max_length=150)
    date_administered = models.DateField()
    next_due_date = models.DateField()
    veterinarian = models.CharField(max_length=150, blank=True, default='')
    notes = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-date_administered', '-id']

    def __str__(self) -> str:
        return f'{self.vaccine_name} (pet_id={self.pet_id})'
