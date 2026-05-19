from tokenize import TokenError

from rest_framework import generics, viewsets, status, permissions
from rest_framework.decorators import APIView, action
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Utilisateur
from patients.models import Patient
from prestataires.models import Prestataire
from .serializers import (
    RegisterSerializer,
    UtilisateurSerializer,
    UpdateProfileSerializer,
    ChangePasswordSerializer,
    AdminUtilisateurSerializer,
    CustomTokenObtainPairSerializer,
)
from .permissions import IsAdmin, IsOwnerOrAdmin


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class RegisterView(generics.CreateAPIView):
    queryset = Utilisateur.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        if user.role == 'patient':
            Patient.objects.create(utilisateur=user)
        elif user.role == 'prestataire':
            Prestataire.objects.create(
                utilisateur=user,
                specialite=request.data.get('specialite', 'Non défini')
            )

        refresh = RefreshToken.for_user(user)
        return Response({
            "message": "Compte créé avec succès.",
            "user": UtilisateurSerializer(user).data,
            "access": str(refresh.access_token),
            "refresh": str(refresh),
        }, status=status.HTTP_201_CREATED)


class MonProfilView(generics.RetrieveUpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user

    def get_serializer_class(self):
        if self.request.method in ['PUT', 'PATCH']:
            return UpdateProfileSerializer
        return UtilisateurSerializer


class ChangePasswordView(generics.UpdateAPIView):
    serializer_class = ChangePasswordSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user

    def update(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = self.get_object()
        user.set_password(serializer.validated_data['nouveau_password'])
        user.save()
        return Response(
            {"message": "Mot de passe modifié avec succès."},
            status=status.HTTP_200_OK
        )


class AdminUtilisateurViewSet(viewsets.ModelViewSet):
    queryset = Utilisateur.objects.all().order_by('-date_joined')
    serializer_class = AdminUtilisateurSerializer
    permission_classes = [IsAdmin]

    @action(detail=True, methods=['patch'], url_path='toggle-actif')
    def toggle_actif(self, request, pk=None):
        user = self.get_object()
        user.is_active = not user.is_active
        user.save()
        etat = "activé" if user.is_active else "désactivé"
        return Response(
            {"message": f"Compte {etat} avec succès.", "is_active": user.is_active}
        )

    @action(detail=True, methods=['patch'], url_path='changer-role')
    def changer_role(self, request, pk=None):
        user = self.get_object()
        nouveau_role = request.data.get('role')
        roles_valides = ['admin', 'patient', 'prestataire']
        if nouveau_role not in roles_valides:
            return Response(
                {"error": f"Rôle invalide. Choisir parmi : {roles_valides}"},
                status=status.HTTP_400_BAD_REQUEST
            )
        user.role = nouveau_role
        user.save()
        return Response(
            {"message": f"Rôle changé en '{nouveau_role}' avec succès."}
        )

    @action(detail=False, methods=['get'], url_path='par-role/(?P<role>[^/.]+)')
    def par_role(self, request, role=None):
        users = self.queryset.filter(role=role)
        serializer = self.get_serializer(users, many=True)
        return Response(serializer.data)
    
    
class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    def post(self, request):
        try:
            refresh_token = request.data.get("refresh")
            if not refresh_token:
                return Response(
                    {"error": "Refresh token requis."},  
                    status=status.HTTP_400_BAD_REQUEST   
                )
            token = RefreshToken(refresh_token)  
            token.blacklist()                    
            return Response(
                {"message": "Déconnexion réussie."},  
                status=status.HTTP_205_RESET_CONTENT  
            )
        except TokenError:
            return Response(
                {"error": "Token invalide ou déjà révoqué."},  
                status=status.HTTP_400_BAD_REQUEST
            )
