from rest_framework import serializers

from .models import Notification


class NotificationSerializer(serializers.ModelSerializer):
    rendez_vous_id = serializers.IntegerField(source='rendez_vous.id', read_only=True)

    class Meta:
        model = Notification
        fields = [
            'id',
            'rendez_vous_id',
            'type_notif',
            'message',
            'statut_envoi',
            'envoye_le',
            'lu',
            'lu_le',
        ]
        read_only_fields = fields
