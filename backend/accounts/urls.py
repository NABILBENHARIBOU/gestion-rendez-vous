from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    RegisterView,
    MonProfilView,
    ChangePasswordView,
    AdminUtilisateurViewSet,
    LogoutView,
    CustomTokenObtainPairView,
)

router = DefaultRouter()
router.register('admin/utilisateurs', AdminUtilisateurViewSet, basename='admin-utilisateurs')

urlpatterns = [
    # Auth
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/login/',  CustomTokenObtainPairView.as_view(), name='login'),
    path('auth/refresh/',  TokenRefreshView.as_view(), name='refresh'),
    path('auth/logout/', LogoutView.as_view(), name='logout'),


    # Profil personnel
    path('mon-profil/', MonProfilView.as_view(), name='mon-profil'),
    path('mon-profil/password/', ChangePasswordView.as_view(), name='change-password'),
    
    # Admin
    path('', include(router.urls)),
]
