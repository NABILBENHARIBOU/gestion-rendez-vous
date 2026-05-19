import { useEffect, useCallback, useState } from "react";
import { Plus, Pencil, Trash2, Search, Filter, Loader2 } from "lucide-react";
import { useNavigate } from "react-router";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "./ui/table";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import rendezVousService from "../../api/rendezVousService";
import type { RendezVousFilters } from "../../api/rendezVousService";
import prestataireService from "../../api/prestataireService";
import patientService from "../../api/patiensService";
import { mapRendezVousList, mapRendezVousToAppointment } from "../lib/rendezVous";
import type { AppointmentViewModel } from "../lib/rendezVous";
import type { Patient, Prestataire, StatutRDV } from "../../types";
import { authApi } from "../../api/auth";

const statusLabels: Record<StatutRDV, string> = {
  en_attente: "En attente",
  confirme: "Confirmé",
  annule: "Annulé",
};

const statusTriggerClasses: Record<StatutRDV, string> = {
  en_attente: "border-yellow-300 bg-yellow-50 text-yellow-800",
  confirme: "border-green-300 bg-green-50 text-green-800",
  annule: "border-red-300 bg-red-50 text-red-800",
};

export function AppointmentsPage() {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<AppointmentViewModel[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [providers, setProviders] = useState<Prestataire[]>([]);
  const [initialized, setInitialized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPatient, setFilterPatient] = useState<string>("all");
  const [filterProvider, setFilterProvider] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterDate, setFilterDate] = useState<string>("all");
  const [ordering, setOrdering] = useState<string>("-date_rdv");
  const [userRole, setUserRole] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  // Chargement initial : patients, prestataires, profil
  useEffect(() => {
    const init = async () => {
      try {
        const [providersData, patientsData, profile] = await Promise.all([
          prestataireService.getAll(),
          patientService.getAll(),
          authApi.getMonProfil(),
        ]);
        setUserRole(profile.role || "");
        setProviders(providersData);
        setPatients(patientsData);
        setInitialized(true);
      } catch (err) {
        console.error("Erreur chargement données initiales", err);
        setError("Impossible de charger les données.");
        setLoading(false);
      }
    };
    init();
  }, []);

  // Rechargement des RDV à chaque changement de filtre
  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const filters: RendezVousFilters = {};
      if (filterPatient !== "all") filters.patient = Number(filterPatient);
      if (filterProvider !== "all") filters.prestataire = Number(filterProvider);
      if (filterStatus !== "all") filters.status = filterStatus as StatutRDV;
      if (filterDate === "today") {
        filters.date_rdv = new Date().toISOString().split("T")[0];
      }
      filters.ordering = ordering;

      const rendezVous = await rendezVousService.getAll(filters);
      setAppointments(mapRendezVousList(rendezVous, patients, providers));
    } catch (err) {
      console.error("Erreur chargement rendez-vous", err);
      setError("Impossible de charger les rendez-vous.");
    } finally {
      setLoading(false);
    }
  }, [filterPatient, filterProvider, filterStatus, filterDate, ordering, patients, providers]);

  useEffect(() => {
    if (initialized) {
      loadAppointments();
    }
  }, [initialized, loadAppointments]);

  // "upcoming" et "past" restent côté client (non supportés par le backend)
  const displayedAppointments = appointments.filter((appointment) => {
    const today = new Date().toISOString().split("T")[0];

    const matchesSearch =
      appointment.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.providerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.reason.toLowerCase().includes(searchTerm.toLowerCase());

    let matchesDate = true;
    if (filterDate === "upcoming") matchesDate = appointment.date > today;
    else if (filterDate === "past") matchesDate = appointment.date < today;

    return matchesSearch && matchesDate;
  });

  const handleDelete = async (id: number) => {
    if (!confirm("Êtes-vous sûr de vouloir annuler ce rendez-vous ?")) return;
    try {
      await rendezVousService.deleteById(id);
      setAppointments((current) =>
        current.map((a) => a.id === id ? { ...a, status: "annule" } : a)
      );
    } catch (err) {
      console.error("Erreur annulation rendez-vous", err);
      alert("Impossible d'annuler ce rendez-vous.");
    }
  };

  const handleStatusChange = async (appointmentId: number, status: "confirme" | "annule") => {
    setUpdatingId(appointmentId);
    setError("");
    try {
      const updated = await rendezVousService.updateStatus(appointmentId, status);
      const updatedAppointment = mapRendezVousToAppointment(updated, [], providers);
      setAppointments((current) =>
        current.map((a) => a.id === appointmentId ? updatedAppointment : a)
      );
    } catch (err) {
      console.error("Erreur mise à jour du statut", err);
      setError("Impossible de mettre à jour le statut de ce rendez-vous.");
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("fr-FR", {
      day: "2-digit", month: "2-digit", year: "numeric",
    });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">Gestion des Rendez-vous</h1>
          <p className="text-gray-500 mt-1">
            {loading ? "Chargement..." : `${displayedAppointments.length} rendez-vous`}
          </p>
        </div>
        <Button
          onClick={() => navigate("/dashboard/appointments/new")}
          className="bg-blue-600 hover:bg-blue-700 rounded-lg"
        >
          <Plus className="w-4 h-4 mr-2" />
          Créer un rendez-vous
        </Button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Liste des Rendez-vous</CardTitle>
          <div className="flex flex-col sm:flex-row gap-3 mt-4">

            {/* Recherche texte — côté client */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Rechercher un rendez-vous..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 rounded-lg"
              />
            </div>

            {/* Filtre médecin — backend */}
            <Select value={filterProvider} onValueChange={setFilterProvider}>
              <SelectTrigger className="w-full sm:w-56 rounded-lg">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les médecins</SelectItem>
                {providers.map((provider) => (
                  <SelectItem key={provider.id} value={String(provider.id)}>
                    {`${provider.prenom} ${provider.nom}`.trim()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Filtre patient — backend */}
            <Select value={filterPatient} onValueChange={setFilterPatient}>
              <SelectTrigger className="w-full sm:w-56 rounded-lg">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les patients</SelectItem>
                {patients.map((patient) => (
                  <SelectItem key={patient.id} value={String(patient.id)}>
                    {`${patient.prenom} ${patient.nom}`.trim()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Filtre date — today via backend, upcoming/past côté client */}
            <Select value={filterDate} onValueChange={setFilterDate}>
              <SelectTrigger className="w-full sm:w-48 rounded-lg">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les dates</SelectItem>
                <SelectItem value="today">Aujourd'hui</SelectItem>
                <SelectItem value="upcoming">À venir</SelectItem>
                <SelectItem value="past">Passés</SelectItem>
              </SelectContent>
            </Select>

          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient</TableHead>
                    <TableHead>Médecin</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Heure</TableHead>
                    <TableHead>Motif</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {displayedAppointments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="py-8 text-center text-gray-500">
                        Aucun rendez-vous trouvé
                      </TableCell>
                    </TableRow>
                  ) : (
                    displayedAppointments.map((appointment) => (
                      <TableRow key={appointment.id}>
                        <TableCell>{appointment.patientName}</TableCell>
                        <TableCell>{appointment.providerName}</TableCell>
                        <TableCell>{formatDate(appointment.date)}</TableCell>
                        <TableCell>{appointment.time}</TableCell>
                        <TableCell>{appointment.reason}</TableCell>
                        <TableCell>
                          {userRole === "admin" ? (
                            <Select
                              value={appointment.status}
                              onValueChange={(value) => {
                                if (value === "confirme" || value === "annule") {
                                  handleStatusChange(appointment.id, value);
                                }
                              }}
                              disabled={updatingId === appointment.id}
                            >
                              <SelectTrigger
                                className={`w-[130px] rounded-lg ${statusTriggerClasses[appointment.status]}`}
                              >
                                <SelectValue>{statusLabels[appointment.status]}</SelectValue>
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="en_attente">En attente</SelectItem>
                                <SelectItem value="confirme">Confirmé</SelectItem>
                                <SelectItem value="annule">Annulé</SelectItem>
                              </SelectContent>
                            </Select>
                          ) : (
                            <span
                              className={`inline-flex rounded px-2 py-1 text-xs font-semibold ${statusTriggerClasses[appointment.status]}`}
                            >
                              {statusLabels[appointment.status]}
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => navigate(`/dashboard/appointments/edit/${appointment.id}`)}
                              className="rounded-lg"
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(appointment.id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}