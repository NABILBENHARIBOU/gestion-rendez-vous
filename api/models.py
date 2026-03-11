from django.db import models

# Create your models here.
class RendezVous(models.Model):
    nom = models.CharField(max_length=100)
    email = models.EmailField()
    date = models.DateTimeField()

    def __str__(self):
        return self.nom