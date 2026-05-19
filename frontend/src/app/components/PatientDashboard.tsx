import { useEffect, useMemo, useState } from "react";
import { Calendar, Clock, User, FileText, Plus, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { authApi } from "../../api/auth";
import patientService from "../../api/patiensService";
import prestataireService from "../../api/prestataireService";
import rendezVousService from "../../api/rendezVousService";
import { PatientAppointmentsList } from "./PatientAppointmentsList";
import { getTodayLocalDate, mapRendezVousList, sortAppointments } from "../lib/rendezVous";
import type { AppointmentViewModel } from "../lib/rendezVous";

export function PatientDashboard() {
  const navigate = useNavigate();
  const [patientName, setPatientName] = useState("...");
  const [appointments, setAppointments] = useState<AppointmentViewModel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [profile, rendezVous, providers] = await Promise.all([
          authApi.getMonProfil(),
          patientService.getMyAppointments(),
          prestataireService.getAll(),
        ]);
        const fullName = `${profile.first_name || ""} ${profile.last_name || ""}`.trim();
        setPatientName(fullName || profile.username || "Patient");
        setAppointments(sortAppointments(mapRendezVousList(rendezVous, [], providers)));
      } catch (error) {
        console.error("Erreur lors du chargement du tableau de bord patient", error);
        setPatientName("Patient");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const today = getTodayLocalDate();
  const upcomingAppointments = useMemo(
    () =>
      appointments.filter(
        (appointment) => appointment.date >= today && appointment.status !== "annule",
      ),
    [appointments, today],
  );
  const pastAppointments = useMemo(
    () =>
      appointments.filter(
        (appointment) => appointment.date < today && appointment.status !== "annule",
      ),
    [appointments, today],
  );
  const nextAppointment = upcomingAppointments[0];

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const handleCancelAppointment = async () => {
    if (!nextAppointment) {
      return;
    }
    if (!confirm("Annuler ce rendez-vous ?")) {
      return;
    }

    try {
      await rendezVousService.deleteById(nextAppointment.id);
      setAppointments((current) => current.filter((appointment) => appointment.id !== nextAppointment.id));
    } catch (error) {
      console.error("Erreur annulation rendez-vous", error);
      alert("Impossible d'annuler ce rendez-vous.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">Bienvenue, {patientName}</h1>
          <p className="text-gray-500 mt-1">Voici votre espace personnel</p>
        </div>
        <Link to="/dashboard/appointments/new">
          <Button className="bg-blue-600 hover:bg-blue-700 rounded-lg">
            <Plus className="w-4 h-4 mr-2" />
            Prendre rendez-vous
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Prochain rendez-vous</p>
                <p className="text-2xl font-semibold text-gray-900 mt-1">
                  {loading ? "..." : nextAppointment ? formatDate(nextAppointment.date).split(" ")[0] : "Aucun"}
                </p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Rendez-vous à venir</p>
                <p className="text-2xl font-semibold text-gray-900 mt-1">
                  {loading ? "..." : upcomingAppointments.length}
                </p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-green-50 flex items-center justify-center">
                <Clock className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Consultations passées</p>
                <p className="text-2xl font-semibold text-gray-900 mt-1">
                  {loading ? "..." : pastAppointments.length}
                </p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-purple-50 flex items-center justify-center">
                <FileText className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      ) : (
        <>

          <PatientAppointmentsList
            appointments={upcomingAppointments}
            title="Mes rendez-vous à venir"
            emptyMessage="Vous n'avez aucun rendez-vous planifie"
            maxItems={5}
          />
        </>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <Link to="/dashboard/profile">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                  <User className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Mon profil</h3>
                  <p className="text-sm text-gray-500">Gérer mes informations personnelles</p>
                </div>
              </div>
            </CardContent>
          </Link>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <Link to="/dashboard/calendar">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Calendrier</h3>
                  <p className="text-sm text-gray-500">Voir tous mes rendez-vous</p>
                </div>
              </div>
            </CardContent>
          </Link>
        </Card>
      </div>
    </div>
  );
}
