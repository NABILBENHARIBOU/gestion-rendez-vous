import { useEffect, useMemo, useState } from "react";
import { Users, UserCog, Calendar, CalendarCheck, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import rendezVousService from "../../api/rendezVousService";
import patientService from "../../api/patiensService";
import prestataireService from "../../api/prestataireService";
import { getTodayLocalDate, mapRendezVousList, sortAppointments } from "../lib/rendezVous";
import type { AppointmentViewModel } from "../lib/rendezVous";
import type { Patient, Prestataire } from "../../types";

export function Dashboard() {
  const [appointments, setAppointments] = useState<AppointmentViewModel[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [providers, setProviders] = useState<Prestataire[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError("");
      try {
        const [rendezVous, patientsData, providersData] = await Promise.all([
          rendezVousService.getAll(),
          patientService.getAll(),
          prestataireService.getAll(),
        ]);
        setPatients(patientsData);
        setProviders(providersData);
        setAppointments(
          sortAppointments(mapRendezVousList(rendezVous, patientsData, providersData))
        );
      } catch (err) {
        console.error("Erreur chargement dashboard admin", err);
        setError("Impossible de charger le tableau de bord.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const today = getTodayLocalDate();

  const todayAppointments = useMemo(
    () =>
      appointments.filter(
        (appointment) => appointment.date === today && appointment.status !== "annule",
      ),
    [appointments, today],
  );

  const upcomingAppointments = useMemo(
    () =>
      appointments.filter(
        (appointment) => appointment.date > today && appointment.status !== "annule",
      ),
    [appointments, today],
  );

  const stats = [
    {
      title: "Rendez-vous aujourd'hui",
      value: todayAppointments.length,
      icon: CalendarCheck,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "Total Patients",
      value: patients.length,
      icon: Users,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "Total Médecins",
      value: providers.length,
      icon: UserCog,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      title: "Rendez-vous à venir",
      value: upcomingAppointments.length,
      icon: Calendar,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-gray-900">Tableau de bord</h1>
        <p className="text-gray-500 mt-1">Bienvenue dans votre espace de gestion</p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{stat.title}</p>
                  <p className="text-3xl font-semibold text-gray-900 mt-2">
                    {loading ? "..." : stat.value}
                  </p>
                </div>
                <div className={`w-12 h-12 rounded-lg ${stat.bgColor} flex items-center justify-center`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Rendez-vous d'aujourd'hui</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
          ) : todayAppointments.length === 0 ? (
            <p className="text-gray-500 text-center py-8">Aucun rendez-vous aujourd'hui</p>
          ) : (
            <div className="space-y-3">
              {todayAppointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{appointment.patientName}</p>
                    <p className="text-sm text-gray-500">{appointment.reason}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{appointment.time}</p>
                    <p className="text-xs text-gray-500">{appointment.providerName}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Prochains rendez-vous</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
          ) : upcomingAppointments.length === 0 ? (
            <p className="text-gray-500 text-center py-8">Aucun rendez-vous à venir</p>
          ) : (
            <div className="space-y-3">
              {upcomingAppointments.slice(0, 5).map((appointment) => (
                <div
                  key={appointment.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{appointment.patientName}</p>
                    <p className="text-sm text-gray-500">{appointment.reason}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      {new Date(appointment.date).toLocaleDateString("fr-FR")} -{" "}
                      {appointment.time}
                    </p>
                    <p className="text-xs text-gray-500">{appointment.providerName}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default Dashboard;
