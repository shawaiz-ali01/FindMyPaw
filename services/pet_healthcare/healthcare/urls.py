from django.urls import path

from .views import (
    health_check,
    internal_public_health,
    pet_medical_detail,
    pet_vaccination_list,
    vaccination_record_detail,
)

urlpatterns = [
    path('health/', health_check, name='healthcare-health-check'),
    path('pets/<int:pet_id>/medical/', pet_medical_detail, name='pet-medical-detail'),
    path('pets/<int:pet_id>/vaccinations/', pet_vaccination_list, name='pet-vaccination-list'),
    path('vaccinations/<int:record_id>/', vaccination_record_detail, name='vaccination-record-detail'),
    path(
        'internal/pets/<int:pet_id>/public-health/',
        internal_public_health,
        name='internal-public-health',
    ),
]
