from django.contrib import admin

from .models import Disponibilite, Prestataire


@admin.register(Prestataire)
class PrestataireAdmin(admin.ModelAdmin):
    list_display = ("id", "utilisateur", "specialite")
    search_fields = (
        "utilisateur__username",
        "utilisateur__first_name",
        "utilisateur__last_name",
        "utilisateur__email",
        "specialite",
    )


@admin.register(Disponibilite)
class DisponibiliteAdmin(admin.ModelAdmin):
    list_display = ("id", "prestataire", "jour_semaine", "heure_debut", "heure_fin", "actif")
    list_filter = ("jour_semaine", "actif")
    search_fields = (
        "prestataire__utilisateur__username",
        "prestataire__utilisateur__first_name",
        "prestataire__utilisateur__last_name",
        "prestataire__specialite",
    )
