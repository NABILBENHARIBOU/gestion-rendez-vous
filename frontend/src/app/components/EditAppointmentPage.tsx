import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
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
import type { Patient, Prestataire, Role } from "../../types";

export function EditAppointmentPage() {
  const navigate = useNavigate();
  const { id } = useParams();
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
      if (!id) {
        setError("Identifiant de rendez-vous manquant.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");
      try {
        const profile = await authApi.getMonProfil();
        setRole(profile.role);

        const [appointment, providersData] = await Promise.all([
          rendezVousService.getById(Number(id)),
          prestataireService.getAll(),
        ]);

        setProviders(providersData);
        setFormData({
          patientId: String(appointment.patient),
          providerId: String(appointment.prestataire),
          date: appointment.date_rdv,
          time: appointment.heure_rdv,
          reason: appointment.motif,
        });

        if (profile.role === "patient") {
          const patient = await patientService.getMyProfile();
          setPatients([patient]);
        } else {
          const patientsData = await patientService.getAll();
          setPatients(patientsData);
        }
      } catch (err) {
        console.error("Erreur chargement rendez-vous", err);
        setError("Impossible de charger ce rendez-vous.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  const selectedPatient = useMemo(
    () => patients.find((patient) => String(patient.id) === formData.patientId),
    [formData.patientId, patients],
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) {
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await rendezVousService.update(Number(id), {
        patient: Number(formData.patientId),
        prestataire: Number(formData.providerId),
        date_rdv: formData.date,
        heure_rdv: formData.time,
        motif: formData.reason,
      });
      navigate(role === "patient" ? "/dashboard/patient/appointments" : "/dashboard/appointments");
    } catch (err: any) {
      console.error("Erreur modification rendez-vous", err);
      const apiError = err?.response?.data;
      const message =
        typeof apiError === "string"
          ? apiError
          : Object.values(apiError ?? {}).flat().join(" ") || "Impossible de modifier ce rendez-vous.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="rounded-lg">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Retour
        </Button>
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">Modifier le Rendez-vous</h1>
          <p className="text-gray-500 mt-1">Mettre à jour les informations du rendez-vous</p>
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
                <Button type="button" variant="outline" onClick={() => navigate(-1)} className="rounded-lg">
                  Annuler
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Enregistrer"}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
