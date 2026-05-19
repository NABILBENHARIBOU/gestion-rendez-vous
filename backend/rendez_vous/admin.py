from django.contrib import admin

from notifications.utils import envoyer_notification

from .models import RendezVous


@admin.register(RendezVous)
class RendezVousAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "patient",
        "prestataire",
        "date_rdv",
        "heure_rdv",
        "status",
        "created_at",
    )
    list_filter = ("status", "date_rdv", "prestataire")
    search_fields = (
        "patient__utilisateur__username",
        "patient__utilisateur__first_name",
        "patient__utilisateur__last_name",
        "prestataire__utilisateur__username",
        "prestataire__utilisateur__first_name",
        "prestataire__utilisateur__last_name",
        "motif",
    )
    autocomplete_fields = ("patient", "prestataire")
    readonly_fields = ("created_at",)
    ordering = ("-date_rdv", "-heure_rdv")
    actions = ("mark_as_confirme", "mark_as_annule")

    @admin.action(description="Marquer les rendez-vous sélectionnés comme confirmés")
    def mark_as_confirme(self, request, queryset):
        self._update_status(queryset, "confirme")

    @admin.action(description="Marquer les rendez-vous sélectionnés comme annulés")
    def mark_as_annule(self, request, queryset):
        self._update_status(queryset, "annule")

    def save_model(self, request, obj, form, change):
        previous_status = None
        if change:
            previous_status = (
                RendezVous.objects.filter(pk=obj.pk)
                .values_list("status", flat=True)
                .first()
            )

        super().save_model(request, obj, form, change)

        if change and previous_status != obj.status:
            self._send_status_notification(obj)

    def _update_status(self, queryset, status_value):
        for rendez_vous in queryset.exclude(status=status_value):
            rendez_vous.status = status_value
            rendez_vous.save(update_fields=["status"])
            self._send_status_notification(rendez_vous)

    def _send_status_notification(self, rendez_vous):
        notification_type = "confirmation" if rendez_vous.status == "confirme" else "annulation"
        if rendez_vous.status in {"confirme", "annule"}:
            envoyer_notification(rendez_vous, notification_type)
