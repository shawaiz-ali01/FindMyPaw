from django.contrib import admin

from .models import PetMedicalProfile, VaccinationRecord

admin.site.register(PetMedicalProfile)
admin.site.register(VaccinationRecord)
