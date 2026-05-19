from rest_framework import serializers
from .models import Patient
from accounts.models import Utilisateur

class PatientSerializer(serializers.ModelSerializer):
    username   = serializers.CharField(source='utilisateur.username',   read_only=True)
    nom        = serializers.CharField(source='utilisateur.last_name',  read_only=True)
    prenom     = serializers.CharField(source='utilisateur.first_name', read_only=True)
    email      = serializers.EmailField(source='utilisateur.email',     read_only=True)
    telephone  = serializers.CharField(source='utilisateur.telephone',  read_only=True)
    is_active  = serializers.BooleanField(source='utilisateur.is_active', read_only=True)

    class Meta:
        model  = Patient
        fields = [
            'id', 'username', 'nom', 'prenom',
            'email', 'telephone', 'is_active',
            'adresse', 'date_naissance',
        ]


class PatientUpdateSerializer(serializers.ModelSerializer):
    nom       = serializers.CharField(source='utilisateur.last_name',  required=False)
    prenom    = serializers.CharField(source='utilisateur.first_name', required=False)
    email     = serializers.EmailField(source='utilisateur.email',     required=False)
    telephone = serializers.CharField(source='utilisateur.telephone',  required=False)

    class Meta:
        model  = Patient
        fields = ['nom', 'prenom', 'email', 'telephone', 'adresse', 'date_naissance']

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