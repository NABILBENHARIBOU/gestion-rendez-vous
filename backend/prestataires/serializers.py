from rest_framework import serializers
from .models import Prestataire, Disponibilite


class DisponibiliteSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Disponibilite
        fields = ['id', 'jour_semaine', 'heure_debut', 'heure_fin', 'actif']

    def validate(self, data):
        if data['heure_debut'] >= data['heure_fin']:
            raise serializers.ValidationError(
                "L'heure de début doit être avant l'heure de fin."
            )
        # Vérifier chevauchement avec une autre plage du même prestataire
        prestataire = self.context.get('prestataire')
        if prestataire:
            chevauchement = Disponibilite.objects.filter(
                prestataire=prestataire,
                jour_semaine=data['jour_semaine'],
                heure_debut__lt=data['heure_fin'],
                heure_fin__gt=data['heure_debut'],
            ).exists()
            if chevauchement:
                raise serializers.ValidationError(
                    "Cette plage chevauche une disponibilité existante."
                )
        return data


class PrestataireSerializer(serializers.ModelSerializer):
    username      = serializers.CharField(source='utilisateur.username',    read_only=True)
    nom           = serializers.CharField(source='utilisateur.last_name',   read_only=True)
    prenom        = serializers.CharField(source='utilisateur.first_name',  read_only=True)
    email         = serializers.EmailField(source='utilisateur.email',      read_only=True)
    telephone     = serializers.CharField(source='utilisateur.telephone',   read_only=True)
    is_active     = serializers.BooleanField(source='utilisateur.is_active',read_only=True)
    disponibilites = DisponibiliteSerializer(many=True, read_only=True)

    class Meta:
        model  = Prestataire
        fields = [
            'id', 'username', 'nom', 'prenom',
            'email', 'telephone', 'is_active',
            'specialite', 'disponibilites',
        ]


class PrestataireUpdateSerializer(serializers.ModelSerializer):
    nom       = serializers.CharField(source='utilisateur.last_name',  required=False)
    prenom    = serializers.CharField(source='utilisateur.first_name', required=False)
    email     = serializers.EmailField(source='utilisateur.email',     required=False)
    telephone = serializers.CharField(source='utilisateur.telephone',  required=False)

    class Meta:
        model  = Prestataire
        fields = ['nom', 'prenom', 'email', 'telephone', 'specialite']

    def update(self, instance, validated_data):
        user_data = validated_data.pop('utilisateur', {})
        user = instance.utilisateur
        for attr, value in user_data.items():
            setattr(user, attr, value)
        user.save()
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance