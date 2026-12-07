from django.contrib import admin

from .models import Pet


@admin.register(Pet)
class PetAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'breed', 'owner', 'lost', 'created_at')
    list_filter = ('lost', 'gender')
    search_fields = ('name', 'breed', 'owner__username')
