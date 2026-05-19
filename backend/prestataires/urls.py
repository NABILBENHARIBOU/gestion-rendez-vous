from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PrestataireViewSet

router = DefaultRouter()
router.register('prestataires', PrestataireViewSet, basename='prestataires')

urlpatterns = [
    path('', include(router.urls)),
]