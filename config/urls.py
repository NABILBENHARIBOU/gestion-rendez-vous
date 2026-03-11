from django.contrib import admin
from django.urls import include, path
from rest_framework import routers
from api.views import RendezVousViewSet


router = routers.DefaultRouter()
router.register(r'rendez-vous', RendezVousViewSet)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include(router.urls)),
]
