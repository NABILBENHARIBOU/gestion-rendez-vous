from rest_framework import serializers
from .models import RendezVous
from datetime import date

WEEKDAY_TO_FRENCH = {
    'monday': 'lundi',
    'tuesday': 'mardi',
    'wednesday': 'mercredi',
    'thursday': 'jeudi',
    'friday': 'vendredi',
    'saturday': 'samedi',
    'sunday': 'dimanche',
}


class RendezVousSerializer(serializers.ModelSerializer):
    patient_nom_complet = serializers.SerializerMethodField()
    prestataire_nom_complet = serializers.SerializerMethodField()
    prestataire_specialite = serializers.CharField(source='prestataire.specialite', read_only=True)

    class Meta:
        model = RendezVous
        fields = [
            'id',
            'patient',
            'prestataire',
            'date_rdv',
            'heure_rdv',
            'motif',
            'status',
            'created_at',
            'patient_nom_complet',
            'prestataire_nom_complet',
            'prestataire_specialite',
        ]
        read_only_fields = ['status', 'created_at']

    def get_patient_nom_complet(self, obj):
        return obj.patient.utilisateur.get_full_name() or obj.patient.utilisateur.username

    def get_prestataire_nom_complet(self, obj):
        return obj.prestataire.utilisateur.get_full_name() or obj.prestataire.utilisateur.username

    def validate(self, data):
        # Vérifier que la date n'est pas dans le passé
        if data['date_rdv'] < date.today():
            raise serializers.ValidationError("La date du rendez-vous ne peut pas être dans le passé.")

        # Vérifier la disponibilité du prestataire
        jour = WEEKDAY_TO_FRENCH[data['date_rdv'].strftime('%A').lower()]
        dispo = data['prestataire'].disponibilites.filter(
            jour_semaine=jour,
            heure_debut__lte=data['heure_rdv'],
            heure_fin__gte=data['heure_rdv'],
            actif=True
        ).exists()
        if not dispo:
            raise serializers.ValidationError("Le prestataire n'est pas disponible à ce créneau.")

        # Vérifier les conflits de rendez-vous
        conflit = RendezVous.objects.filter(
            prestataire=data['prestataire'],
            date_rdv=data['date_rdv'],
            heure_rdv=data['heure_rdv'],
        ).exclude(status='annule').exists()
        if conflit:
            raise serializers.ValidationError("Ce créneau est déjà réservé.")

        return data
