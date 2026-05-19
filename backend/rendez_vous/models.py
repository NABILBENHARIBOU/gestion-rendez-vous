from django.db import models

from patients.models import Patient
from prestataires.models import Prestataire

class RendezVous(models.Model):
    STATUS = [
         ('en_attente', 'En attente'),
        ('confirme', 'Confirmé'),
        ('annule', 'Annulé'),
    ]
    patient = models.ForeignKey(Patient, models.CASCADE, related_name='rendez_vous')
    prestataire = models.ForeignKey(Prestataire, models.CASCADE, related_name='rendez_vous')
    date_rdv = models.DateField()
    heure_rdv = models.TimeField()
    motif = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS, default='en_attente')
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"RDV {self.patient} avec {self.prestataire} le {self.date_rdv} à {self.heure_rdv}"
