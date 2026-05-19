from django.contrib.auth.models import AbstractUser
from django.db import models

class Utilisateur(AbstractUser):
    ROLES = [
        ('admin', 'Admin'),
        ('patient', 'Patient'),
        ('prestataire', 'Prestataire'),
    ]
    role = models.CharField(max_length=20, choices=ROLES, default='patient')
    telephone = models.CharField(max_length=20, blank=True)

    groups = models.ManyToManyField(
        'auth.Group',
        related_name='utilisateur_set',
        blank=True,
    )
    user_permissions = models.ManyToManyField(
        'auth.Permission',
        related_name='utilisateur_set',
        blank=True,
    )

    def __str__(self):
        return f"{self.get_full_name()} ({self.role})"