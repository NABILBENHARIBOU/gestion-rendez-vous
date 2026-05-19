from .models import Notification

def envoyer_notification(rdv, type_notif):
    if type_notif == 'confirmation':
        message = (
            f"Votre rendez-vous avec {rdv.prestataire} "
            f"le {rdv.date_rdv} à {rdv.heure_rdv} est confirmé."
        )
    else:
        message = (
            f"Votre rendez-vous avec {rdv.prestataire} "
            f"le {rdv.date_rdv} à {rdv.heure_rdv} a été annulé."
        )

    Notification.objects.create(rendez_vous=rdv, type_notif=type_notif, message=message)
    print(f"[NOTIFICATION] {message}")  # Simulation console