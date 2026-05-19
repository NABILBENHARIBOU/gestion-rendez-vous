from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password

from .models import Utilisateur
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        data['user_id'] = self.user.id  
        return data


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True, required=True, validators=[validate_password]
    )
    password2 = serializers.CharField(write_only=True, required=True)
    specialite = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = Utilisateur
        fields = [
            'id', 'username', 'email',
            'first_name', 'last_name',
            'role', 'telephone',
            'password', 'password2',
            'specialite',
        ]

    def validate(self, data):
        if data['password'] != data['password2']:
            raise serializers.ValidationError(
                {"password": "Les mots de passe ne correspondent pas."}
            )
        if not data.get('email'):
            raise serializers.ValidationError(
                {"email": "L'email est obligatoire."}
            )
        return data

    def create(self, validated_data):
        validated_data.pop('password2')
        password = validated_data.pop('password')
        validated_data.pop('specialite', None)
        user = Utilisateur(**validated_data)
        user.set_password(password)
        user.save()
        return user



class UtilisateurSerializer(serializers.ModelSerializer):
    class Meta:
        model = Utilisateur
        fields = [
            'id', 'username', 'email',
            'first_name', 'last_name',
            'role', 'telephone',
            'is_active', 'date_joined'
        ]
        read_only_fields = ['date_joined', 'role']



class UpdateProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = Utilisateur
        fields = ['first_name', 'last_name', 'email', 'telephone']

    def validate_email(self, value):
        user = self.context['request'].user
        if Utilisateur.objects.exclude(pk=user.pk).filter(email=value).exists():
            raise serializers.ValidationError("Cet email est déjà utilisé.")
        return value



class ChangePasswordSerializer(serializers.Serializer):
    ancien_password = serializers.CharField(required=True)
    nouveau_password = serializers.CharField(
        required=True, validators=[validate_password]
    )
    nouveau_password2 = serializers.CharField(required=True)

    def validate_ancien_password(self, value):
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError("Ancien mot de passe incorrect.")
        return value

    def validate(self, data):
        if data['nouveau_password'] != data['nouveau_password2']:
            raise serializers.ValidationError(
                {"nouveau_password": "Les nouveaux mots de passe ne correspondent pas."}
            )
        return data



class AdminUtilisateurSerializer(serializers.ModelSerializer):
    class Meta:
        model = Utilisateur
        fields = [
            'id', 'username', 'email',
            'first_name', 'last_name',
            'role', 'telephone',
            'is_active', 'date_joined'
        ]