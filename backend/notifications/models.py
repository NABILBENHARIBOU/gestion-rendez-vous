from django.db import models
from rendez_vous.models import RendezVous

class Notification(models.Model):
    TYPES = [
        ('confirmation', 'Confirmation'), 
        ('annulation', 'Annulation')
    ]
    
    STATUTS = [('envoye', 'Envoyé'), ('echec', 'Échec')]
    rendez_vous = models.ForeignKey(RendezVous, on_delete=models.CASCADE, related_name='notifications')
    type_notif = models.CharField(max_length=20, choices=TYPES)
    message = models.TextField()
    statut_envoi = models.CharField(max_length=20, choices=STATUTS, default='envoye')
    envoye_le = models.DateTimeField(auto_now_add=True)
    lu = models.BooleanField(default=False)
    lu_le = models.DateTimeField(null=True, blank=True)
