from rest_framework import viewsets, permissions, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend

from .models import Patient
from .serializers import PatientSerializer, PatientUpdateSerializer
from accounts.permissions import IsAdmin, IsPatient


class PatientViewSet(viewsets.ModelViewSet):
    queryset = Patient.objects.select_related('utilisateur').all()
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['utilisateur__is_active']
    search_fields    = ['utilisateur__first_name', 'utilisateur__last_name', 'utilisateur__email']
    ordering_fields  = ['utilisateur__last_name', 'utilisateur__date_joined']

    def get_serializer_class(self):
        if self.action in ['update', 'partial_update', 'mon_profil_update']:
            return PatientUpdateSerializer
        return PatientSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve', 'destroy']:
            return [IsAdmin()]
        if self.action in ['update', 'partial_update']:
            return [IsAdmin() if True else IsPatient()]
        return [permissions.IsAuthenticated()]

    def destroy(self, request, *args, **kwargs):
        patient = self.get_object()
        patient.utilisateur.is_active = False
        patient.utilisateur.save()
        return Response(
            {"message": "Compte patient désactivé avec succès."},
            status=status.HTTP_200_OK
        )

    @action(detail=False, methods=['get'], permission_classes=[IsPatient],
            url_path='mon-profil')
    def mon_profil(self, request):
        patient = Patient.objects.get(utilisateur=request.user)
        serializer = PatientSerializer(patient)
        return Response(serializer.data)

    @action(detail=False, methods=['put', 'patch'], permission_classes=[IsPatient],
            url_path='mon-profil/modifier')
    def mon_profil_update(self, request):
        patient = Patient.objects.get(utilisateur=request.user)
        serializer = PatientUpdateSerializer(
            patient, data=request.data,
            partial=request.method == 'PATCH',
            context={'request': request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({"message": "Profil mis à jour.", "data": serializer.data})

    @action(detail=False, methods=['get'], permission_classes=[IsPatient],
            url_path='mes-rendez-vous')
    def mes_rendez_vous(self, request):
        from rendez_vous.models import RendezVous
        from rendez_vous.serializers import RendezVousSerializer
        patient = Patient.objects.get(utilisateur=request.user)
        rdvs = RendezVous.objects.filter(patient=patient).order_by('-date_rdv')
        serializer = RendezVousSerializer(rdvs, many=True)
        return Response(serializer.data)