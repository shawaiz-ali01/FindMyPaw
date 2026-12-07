from django.urls import path

from .views import health_check, pet_qr_detail, pet_qr_image, public_qr_profile

urlpatterns = [
    path('health/', health_check, name='qr-health-check'),
    path('qr/pets/<int:pet_id>/', pet_qr_detail, name='pet-qr-detail'),
    path('qr/image/<int:pet_id>/', pet_qr_image, name='pet-qr-image'),
    path('qr/public/<str:qr_token>/', public_qr_profile, name='public-qr-profile'),
]
