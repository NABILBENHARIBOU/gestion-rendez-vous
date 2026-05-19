from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Notification
from .serializers import NotificationSerializer


class NotificationViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = Notification.objects.select_related(
            'rendez_vous',
            'rendez_vous__patient__utilisateur',
            'rendez_vous__prestataire__utilisateur',
        ).order_by('-envoye_le')

        if user.role == 'patient':
            return queryset.filter(rendez_vous__patient__utilisateur=user)
        if user.role == 'prestataire':
            return queryset.filter(rendez_vous__prestataire__utilisateur=user)
        return queryset

    @action(detail=False, methods=['get'], url_path='non-lues')
    def non_lues(self, request):
        notifications = self.get_queryset().filter(lu=False)
        serializer = self.get_serializer(notifications, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'], url_path='resume')
    def resume(self, request):
        queryset = self.get_queryset()
        return Response({
            'total': queryset.count(),
            'non_lues': queryset.filter(lu=False).count(),
        })

    @action(detail=True, methods=['patch'], url_path='marquer-comme-lue')
    def marquer_comme_lue(self, request, pk=None):
        notification = self.get_object()
        if not notification.lu:
            notification.lu = True
            notification.lu_le = timezone.now()
            notification.save(update_fields=['lu', 'lu_le'])
        serializer = self.get_serializer(notification)
        return Response(serializer.data)

    @action(detail=False, methods=['patch'], url_path='marquer-tout-comme-lu')
    def marquer_tout_comme_lu(self, request):
        queryset = self.get_queryset().filter(lu=False)
        now = timezone.now()
        queryset.update(lu=True, lu_le=now)
        return Response({'message': 'Notifications marquées comme lues.'}, status=status.HTTP_200_OK)
