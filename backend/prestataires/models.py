from django.db import models
from accounts.models import Utilisateur

class Prestataire(models.Model):
    utilisateur = models.OneToOneField(Utilisateur, on_delete=models.CASCADE)
    specialite = models.CharField(max_length=200)
    
    def __str__(self):
        nom_complet = self.utilisateur.get_full_name() or self.utilisateur.username
        return f"{nom_complet} - {self.specialite}"
    
    
class Disponibilite(models.Model):
    JOURS = [
         ('lundi','Lundi'), ('mardi','Mardi'), ('mercredi','Mercredi'),
        ('jeudi','Jeudi'), ('vendredi','Vendredi'), ('samedi','Samedi'),
    ]
    prestataire = models.ForeignKey(Prestataire, on_delete=models.CASCADE, related_name='disponibilites')
    jour_semaine = models.CharField(max_length=20, choices=JOURS)
    heure_debut = models.TimeField()
    heure_fin = models.TimeField()
    actif = models.BooleanField(default=True)
    
    def __str__(self):
        return f"{self.prestataire} - {self.jour_semaine} {self.heure_debut}-{self.heure_fin}"

