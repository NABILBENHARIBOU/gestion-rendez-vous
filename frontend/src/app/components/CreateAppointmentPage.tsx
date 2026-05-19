import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import rendezVousService from "../../api/rendezVousService";
import patientService from "../../api/patiensService";
import prestataireService from "../../api/prestataireService";
import { authApi } from "../../api/auth";
import type { Disponibilite, Patient, Prestataire, Role } from "../../types";

const DAYS_OF_WEEK = [
  { label: "Lundi", value: "lundi" },
  { label: "Mardi", value: "mardi" },
  { label: "Mercredi", value: "mercredi" },
  { label: "Jeudi", value: "jeudi" },
  { label: "Vendredi", value: "vendredi" },
  { label: "Samedi", value: "samedi" },
];

const WEEKDAY_TO_FRENCH: Record<number, string> = {
  1: "lundi",
  2: "mardi",
  3: "mercredi",
  4: "jeudi",
  5: "vendredi",
  6: "samedi",
  0: "dimanche",
};

export function CreateAppointmentPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState<Role | "">("");
  const [patients, setPatients] = useState<Patient[]>([]);
  const [providers, setProviders] = useState<Prestataire[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    patientId: "",
    providerId: "",
    date: "",
    time: "",
    reason: "",
  });

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError("");
      try {
        const profile = await authApi.getMonProfil();
        setRole(profile.role);

        const providersData = await prestataireService.getAll();
        setProviders(providersData);

        if (profile.role === "patient") {
          const patient = await patientService.getMyProfile();
          setPatients([patient]);
          setFormData((current) => ({ ...current, patientId: String(patient.id) }));
        } else {
          const patientsData = await patientService.getAll();
          setPatients(patientsData);
        }
      } catch (err) {
        console.error("Erreur chargement formulaire rendez-vous", err);
        setError("Impossible de charger les données nécessaires.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const selectedPatient = useMemo(
    () => patients.find((patient) => String(patient.id) === formData.patientId),
    [formData.patientId, patients],
  );
  const selectedProvider = useMemo(
    () => providers.find((provider) => String(provider.id) === formData.providerId),
    [formData.providerId, providers],
  );
  const selectedProviderSlots = selectedProvider?.disponibilites.filter((slot) => slot.actif) ?? [];
  const selectedDayKey = formData.date
    ? WEEKDAY_TO_FRENCH[new Date(`${formData.date}T00:00:00`).getDay()]
    : "";
  const selectedDaySlots = selectedDayKey
    ? selectedProviderSlots.filter((slot) => slot.jour_semaine === selectedDayKey)
    : [];

  const renderSlots = (slots: Disponibilite[]) =>
    slots.map((slot) => (
      <span
        key={slot.id}
        className="inline-flex rounded bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700"
      >
        {slot.heure_debut} - {slot.heure_fin}
      </span>
    ));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await rendezVousService.create({
        patient: Number(formData.patientId),
        prestataire: Number(formData.providerId),
        date_rdv: formData.date,
        heure_rdv: formData.time,
        motif: formData.reason,
      });
      navigate(role === "patient" ? "/dashboard/patient/appointments" : "/dashboard/appointments");
    } catch (err: any) {
      console.error("Erreur création rendez-vous", err);
      const apiError = err?.response?.data;
      const message =
        typeof apiError === "string"
          ? apiError
          : Object.values(apiError ?? {}).flat().join(" ") || "Impossible de créer ce rendez-vous.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(-1)}
          className="rounded-lg"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Retour
        </Button>
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">Créer un Rendez-vous</h1>
          <p className="text-gray-500 mt-1">Planifier un nouveau rendez-vous</p>
        </div>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Informations du Rendez-vous</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
                  {error}
                </div>
              )}

              {role === "patient" && (
                <div className="rounded-lg border border-yellow-200 bg-yellow-50 px-4 py-3 text-yellow-800">
                  Votre demande de rendez-vous sera créée avec le statut "En attente". Le prestataire devra
                  ensuite la confirmer ou l'annuler.
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="patient">Patient</Label>
                {role === "patient" && selectedPatient ? (
                  <Input
                    id="patient"
                    value={`${selectedPatient.prenom} ${selectedPatient.nom}`.trim()}
                    disabled
                    className="rounded-lg"
                  />
                ) : (
                  <Select
                    value={formData.patientId}
                    onValueChange={(value) => setFormData({ ...formData, patientId: value })}
                    required
                  >
                    <SelectTrigger className="rounded-lg">
                      <SelectValue placeholder="Sélectionner un patient" />
                    </SelectTrigger>
                    <SelectContent>
                      {patients.map((patient) => (
                        <SelectItem key={patient.id} value={String(patient.id)}>
                          {`${patient.prenom} ${patient.nom}`.trim()}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="provider">Médecin</Label>
                <Select
                  value={formData.providerId}
                  onValueChange={(value) => setFormData({ ...formData, providerId: value })}
                  required
                >
                  <SelectTrigger className="rounded-lg">
                    <SelectValue placeholder="Sélectionner un médecin" />
                  </SelectTrigger>
                  <SelectContent>
                    {providers.map((provider) => (
                      <SelectItem key={provider.id} value={String(provider.id)}>
                        {`${provider.prenom} ${provider.nom}`.trim()} - {provider.specialite}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedProvider && (
                <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                  <div className="space-y-1">
                    <p className="font-medium text-blue-900">
                      Disponibilités de {`${selectedProvider.prenom} ${selectedProvider.nom}`.trim()}
                    </p>
                    <p className="text-sm text-blue-700">{selectedProvider.specialite}</p>
                  </div>

                  <div className="mt-4 space-y-3">
                    {DAYS_OF_WEEK.map((day) => {
                      const daySlots = selectedProviderSlots.filter(
                        (slot) => slot.jour_semaine === day.value,
                      );

                      return (
                        <div key={day.value} className="flex flex-col gap-2 md:flex-row md:items-center">
                          <div className="w-28 text-sm font-medium text-blue-900">{day.label}</div>
                          <div className="flex flex-wrap gap-2">
                            {daySlots.length > 0 ? (
                              renderSlots(daySlots)
                            ) : (
                              <span className="text-xs text-blue-600">Aucune disponibilité</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {formData.date && (
                    <div className="mt-4 rounded-lg border border-white/70 bg-white/70 p-3">
                      <p className="text-sm font-medium text-blue-900">
                        Créneaux pour la date sélectionnée
                      </p>
                      <p className="mt-1 text-xs text-blue-700">
                        {selectedDayKey
                          ? DAYS_OF_WEEK.find((day) => day.value === selectedDayKey)?.label ?? selectedDayKey
                          : ""}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {selectedDaySlots.length > 0 ? (
                          renderSlots(selectedDaySlots)
                        ) : (
                          <span className="text-xs text-blue-700">
                            Aucun créneau disponible pour ce jour.
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                    className="rounded-lg"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="time">Heure</Label>
                  <Input
                    id="time"
                    type="time"
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    required
                    className="rounded-lg"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reason">Motif de consultation</Label>
                <Textarea
                  id="reason"
                  placeholder="Décrivez le motif du rendez-vous..."
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  required
                  rows={4}
                  className="rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(-1)}
                  className="rounded-lg"
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Créer le rendez-vous"}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
