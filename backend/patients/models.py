from django.db import models

from accounts.models import Utilisateur

class Patient(models.Model):
    utilisateur = models.OneToOneField(Utilisateur, on_delete=models.CASCADE)
    adresse = models.TextField(blank=True)
    date_naissance = models.DateTimeField(null=True, blank=True)
    
    def __str__(self):
        return self.utilisateur.get_full_name() or self.utilisateur.username
