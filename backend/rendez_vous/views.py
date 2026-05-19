
from rest_framework import viewsets, filters, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import RendezVous
from .serializers import RendezVousSerializer
from notifications.utils import envoyer_notification
from accounts.permissions import IsPrestataire
from patients.serializers import PatientSerializer


class RendezVousViewSet(viewsets.ModelViewSet):
    queryset = RendezVous.objects.select_related('patient__utilisateur', 'prestataire__utilisateur').all()
    serializer_class = RendezVousSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['patient', 'prestataire', 'date_rdv', 'status']
    ordering_fields = ['date_rdv', 'heure_rdv']

    def perform_create(self, serializer):
        serializer.save(status='en_attente')

    def perform_destroy(self, instance):
        instance.status = 'annule'
        instance.save()
        envoyer_notification(instance, 'annulation')

    @action(detail=True, methods=['patch'], permission_classes=[permissions.IsAuthenticated], url_path='changer-statut')
    def changer_statut(self, request, pk=None):
        rendez_vous = self.get_object()

        if request.user.role not in ['admin', 'prestataire']:
            return Response(
                {"detail": "Seuls les admins et les prestataires peuvent modifier le statut d'un rendez-vous."},
                status=status.HTTP_403_FORBIDDEN,
            )

        if request.user.role == 'prestataire' and rendez_vous.prestataire.utilisateur != request.user:
            return Response(
                {"detail": "Vous ne pouvez modifier que le statut de vos propres rendez-vous."},
                status=status.HTTP_403_FORBIDDEN,
            )

        nouveau_statut = request.data.get('status')
        if nouveau_statut not in ['confirme', 'annule']:
            return Response(
                {"status": "Le statut doit être 'confirme' ou 'annule'."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        rendez_vous.status = nouveau_statut
        rendez_vous.save(update_fields=['status'])

        if nouveau_statut == 'confirme':
            envoyer_notification(rendez_vous, 'confirmation')
        else:
            envoyer_notification(rendez_vous, 'annulation')

        serializer = self.get_serializer(rendez_vous)
        return Response(serializer.data)


    @action(detail=False, methods=['get'], permission_classes=[IsPrestataire], url_path='mes-patients')
    def mes_patients(self, request):
        user = request.user
        try:
            prestataire = user.prestataire
        except Exception:
            return Response({"detail": "Vous n'êtes pas un prestataire."}, status=status.HTTP_403_FORBIDDEN)
        patient_ids = RendezVous.objects.filter(prestataire=prestataire).values_list('patient', flat=True).distinct()
        from patients.models import Patient
        patients = Patient.objects.filter(id__in=patient_ids).select_related('utilisateur')
        serializer = PatientSerializer(patients, many=True)
        return Response(serializer.data)
