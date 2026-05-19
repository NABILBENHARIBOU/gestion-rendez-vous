from datetime import date, time

from django.contrib.admin.sites import AdminSite
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import Utilisateur
from notifications.models import Notification
from patients.models import Patient
from prestataires.models import Prestataire
from rendez_vous.admin import RendezVousAdmin
from rendez_vous.models import RendezVous


class RendezVousChangerStatutTests(APITestCase):
    def setUp(self):
        self.admin_user = Utilisateur.objects.create_user(
            username="admin",
            password="secret123",
            role="admin",
        )
        self.patient_user = Utilisateur.objects.create_user(
            username="patient",
            password="secret123",
            role="patient",
        )
        self.prestataire_user = Utilisateur.objects.create_user(
            username="prestataire",
            password="secret123",
            role="prestataire",
        )
        self.autre_prestataire_user = Utilisateur.objects.create_user(
            username="prestataire2",
            password="secret123",
            role="prestataire",
        )

        self.patient = Patient.objects.create(utilisateur=self.patient_user)
        self.prestataire = Prestataire.objects.create(
            utilisateur=self.prestataire_user,
            specialite="Cardiologie",
        )
        self.autre_prestataire = Prestataire.objects.create(
            utilisateur=self.autre_prestataire_user,
            specialite="Dermatologie",
        )

        self.rendez_vous = RendezVous.objects.create(
            patient=self.patient,
            prestataire=self.prestataire,
            date_rdv=date.today(),
            heure_rdv=time(10, 0),
            motif="Consultation",
            status="en_attente",
        )

        self.url = reverse("rendez-vous-changer-statut", args=[self.rendez_vous.id])

    def test_admin_peut_changer_le_statut(self):
        self.client.force_authenticate(user=self.admin_user)

        response = self.client.patch(self.url, {"status": "confirme"}, format="json")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.rendez_vous.refresh_from_db()
        self.assertEqual(self.rendez_vous.status, "confirme")
        self.assertTrue(
            Notification.objects.filter(
                rendez_vous=self.rendez_vous,
                type_notif="confirmation",
            ).exists()
        )

    def test_prestataire_peut_changer_le_statut_de_son_rendez_vous(self):
        self.client.force_authenticate(user=self.prestataire_user)

        response = self.client.patch(self.url, {"status": "annule"}, format="json")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.rendez_vous.refresh_from_db()
        self.assertEqual(self.rendez_vous.status, "annule")

    def test_prestataire_ne_peut_pas_changer_le_statut_dun_autre_rendez_vous(self):
        self.client.force_authenticate(user=self.autre_prestataire_user)

        response = self.client.patch(self.url, {"status": "confirme"}, format="json")

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.rendez_vous.refresh_from_db()
        self.assertEqual(self.rendez_vous.status, "en_attente")


class RendezVousAdminTests(APITestCase):
    def setUp(self):
        self.admin_config = RendezVousAdmin(RendezVous, AdminSite())
        self.patient_user = Utilisateur.objects.create_user(
            username="patient-admin",
            password="secret123",
            role="patient",
        )
        self.prestataire_user = Utilisateur.objects.create_user(
            username="prestataire-admin",
            password="secret123",
            role="prestataire",
        )
        self.patient = Patient.objects.create(utilisateur=self.patient_user)
        self.prestataire = Prestataire.objects.create(
            utilisateur=self.prestataire_user,
            specialite="Cardiologie",
        )
        self.rendez_vous = RendezVous.objects.create(
            patient=self.patient,
            prestataire=self.prestataire,
            date_rdv=date.today(),
            heure_rdv=time(11, 0),
            motif="Controle",
            status="en_attente",
        )

    def test_action_admin_confirme_le_statut(self):
        self.admin_config.mark_as_confirme(None, RendezVous.objects.filter(pk=self.rendez_vous.pk))

        self.rendez_vous.refresh_from_db()
        self.assertEqual(self.rendez_vous.status, "confirme")
        self.assertTrue(
            Notification.objects.filter(
                rendez_vous=self.rendez_vous,
                type_notif="confirmation",
            ).exists()
        )

    def test_action_admin_annule_le_statut(self):
        self.admin_config.mark_as_annule(None, RendezVous.objects.filter(pk=self.rendez_vous.pk))

        self.rendez_vous.refresh_from_db()
        self.assertEqual(self.rendez_vous.status, "annule")
        self.assertTrue(
            Notification.objects.filter(
                rendez_vous=self.rendez_vous,
                type_notif="annulation",
            ).exists()
        )
