from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    PetViewSet,
    health_check,
    login_view,
    logout_view,
    me_view,
    register_view,
)

router = DefaultRouter()
router.register(r'pets', PetViewSet, basename='pet')

urlpatterns = [
    path('health/', health_check, name='health-check'),
    path('auth/register/', register_view, name='auth-register'),
    path('auth/login/', login_view, name='auth-login'),
    path('auth/logout/', logout_view, name='auth-logout'),
    path('auth/me/', me_view, name='auth-me'),
    path('', include(router.urls)),
]
