from django.contrib import admin

from .models import PetQR


@admin.register(PetQR)
class PetQRAdmin(admin.ModelAdmin):
    list_display = ('id', 'pet_id', 'pet_name', 'owner_id', 'qr_token', 'lost', 'created_at')
    search_fields = ('pet_name', 'qr_token')
