from rest_framework import viewsets, permissions, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend

from .models import Prestataire, Disponibilite
from .serializers import (
    PrestataireSerializer, PrestataireUpdateSerializer, DisponibiliteSerializer
)
from accounts.permissions import IsAdmin, IsPrestataire


class PrestataireViewSet(viewsets.ModelViewSet):
    queryset = Prestataire.objects.select_related('utilisateur').prefetch_related('disponibilites').all()
    filter_backends  = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['specialite', 'utilisateur__is_active']
    search_fields    = ['utilisateur__first_name', 'utilisateur__last_name', 'specialite']
    ordering_fields  = ['utilisateur__last_name', 'specialite']

    def get_serializer_class(self):
        if self.action in ['update', 'partial_update', 'mon_profil_update']:
            return PrestataireUpdateSerializer
        return PrestataireSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.IsAuthenticated()]
        if self.action in ['update', 'partial_update', 'destroy']:
            return [IsAdmin()]
        return [permissions.IsAuthenticated()]

    def destroy(self, request, *args, **kwargs):
        prestataire = self.get_object()
        prestataire.utilisateur.is_active = False
        prestataire.utilisateur.save()
        return Response(
            {"message": "Compte prestataire désactivé avec succès."},
            status=status.HTTP_200_OK
        )

    # Profil du prestataire connecté
    @action(detail=False, methods=['get'], permission_classes=[IsPrestataire],
            url_path='mon-profil')
    def mon_profil(self, request):
        prestataire = Prestataire.objects.get(utilisateur=request.user)
        serializer  = PrestataireSerializer(prestataire)
        return Response(serializer.data)

    # Mise à jour profil prestataire connecté
    @action(detail=False, methods=['put', 'patch'], permission_classes=[IsPrestataire],
            url_path='mon-profil/modifier')
    def mon_profil_update(self, request):
        prestataire = Prestataire.objects.get(utilisateur=request.user)
        serializer  = PrestataireUpdateSerializer(
            prestataire, data=request.data,
            partial=request.method == 'PATCH',
            context={'request': request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({"message": "Profil mis à jour.", "data": serializer.data})

    # Gérer les disponibilités du prestataire connecté
    @action(detail=False, methods=['get', 'post'], permission_classes=[IsPrestataire],
            url_path='mes-disponibilites')
    def mes_disponibilites(self, request):
        prestataire = Prestataire.objects.get(utilisateur=request.user)

        if request.method == 'GET':
            dispos     = prestataire.disponibilites.all()
            serializer = DisponibiliteSerializer(dispos, many=True)
            return Response(serializer.data)

        # POST — ajouter une disponibilité
        serializer = DisponibiliteSerializer(
            data=request.data,
            context={'prestataire': prestataire}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save(prestataire=prestataire)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    # Supprimer une disponibilité
    @action(detail=False, methods=['delete'], permission_classes=[IsPrestataire],
            url_path='mes-disponibilites/(?P<dispo_id>[^/.]+)')
    def supprimer_disponibilite(self, request, dispo_id=None):
        prestataire = Prestataire.objects.get(utilisateur=request.user)
        try:
            dispo = Disponibilite.objects.get(id=dispo_id, prestataire=prestataire)
            dispo.delete()
            return Response({"message": "Disponibilité supprimée."})
        except Disponibilite.DoesNotExist:
            return Response(
                {"error": "Disponibilité introuvable."},
                status=status.HTTP_404_NOT_FOUND
            )

    # RDV du prestataire connecté
    @action(detail=False, methods=['get'], permission_classes=[IsPrestataire],
            url_path='mes-rendez-vous')
    def mes_rendez_vous(self, request):
        from rendez_vous.models import RendezVous
        from rendez_vous.serializers import RendezVousSerializer
        prestataire = Prestataire.objects.get(utilisateur=request.user)
        rdvs = RendezVous.objects.filter(
            prestataire=prestataire
        ).order_by('-date_rdv', '-heure_rdv')
        serializer = RendezVousSerializer(rdvs, many=True)
        return Response(serializer.data)