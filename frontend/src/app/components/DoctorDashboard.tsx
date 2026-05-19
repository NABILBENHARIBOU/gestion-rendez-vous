import { useEffect, useMemo, useState } from "react";
import { Calendar, Users, Clock, TrendingUp, User, CalendarDays, Loader2 } from "lucide-react";
import { Link } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import prestataireService from "../../api/prestataireService";
import type { Patient } from "../../types";
import { getTodayLocalDate, mapRendezVousList, sortAppointments } from "../lib/rendezVous";
import type { AppointmentViewModel } from "../lib/rendezVous";

export function DoctorDashboard() {
  const [doctorName, setDoctorName] = useState("Médecin");
  const [appointments, setAppointments] = useState<AppointmentViewModel[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [profile, rendezVous, patientsList] = await Promise.all([
          prestataireService.getMyProfile(),
          prestataireService.getMyRendezVous(),
          prestataireService.getMyPatients(),
        ]);
        setDoctorName(`${profile.prenom} ${profile.nom}`.trim() || profile.username || "Médecin");
        setAppointments(sortAppointments(mapRendezVousList(rendezVous)));
        setPatients(patientsList);
      } catch (error) {
        console.error("Erreur tableau de bord prestataire", error);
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


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">Bonjour, {doctorName}</h1>
          <p className="text-gray-500 mt-1">Voici votre planning du jour</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500">
            {new Date().toLocaleDateString("fr-FR", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Aujourd'hui</p>
                <p className="text-3xl font-semibold text-gray-900 mt-1">
                  {loading ? "..." : todayAppointments.length}
                </p>
                <p className="text-xs text-gray-500 mt-1">consultations</p>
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
                <p className="text-sm text-gray-500">À venir</p>
                <p className="text-3xl font-semibold text-gray-900 mt-1">
                  {loading ? "..." : upcomingAppointments.length}
                </p>
                <p className="text-xs text-gray-500 mt-1">rendez-vous</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-orange-50 flex items-center justify-center">
                <Clock className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Mes patients</p>
                <p className="text-3xl font-semibold text-gray-900 mt-1">
                  {loading ? "..." : patients.length}
                </p>
                <p className="text-xs text-gray-500 mt-1">patients actifs</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-green-50 flex items-center justify-center">
                <Users className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Ce mois</p>
                <p className="text-3xl font-semibold text-gray-900 mt-1">
                  {loading ? "..." : appointments.length}
                </p>
                <p className="text-xs text-gray-500 mt-1">consultations</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-purple-50 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Planning du jour</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
          ) : todayAppointments.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">Aucune consultation prévue aujourd'hui</p>
            </div>
          ) : (
            <div className="space-y-3">
              {todayAppointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex-shrink-0 w-16 text-center">
                    <p className="text-lg font-semibold text-blue-600">{appointment.time}</p>
                  </div>
                  <div className="w-px h-12 bg-gray-300" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <User className="w-4 h-4 text-gray-400" />
                      <p className="font-medium text-gray-900">{appointment.patientName}</p>
                    </div>
                    <p className="text-sm text-gray-500">{appointment.reason}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Prochains rendez-vous</CardTitle>
              <Link to="/dashboard/prestataire/appointments">
                <Button variant="ghost" size="sm" className="rounded-lg">
                  Voir tout
                </Button>
              </Link>
            </div>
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
                {upcomingAppointments.slice(0, 4).map((appointment) => (
                  <div
                    key={appointment.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{appointment.patientName}</p>
                      <p className="text-sm text-gray-500">{appointment.reason}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        {new Date(appointment.date).toLocaleDateString("fr-FR", {
                          day: "2-digit",
                          month: "short",
                        })}
                      </p>
                      <p className="text-sm text-blue-600">{appointment.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Actions rapides</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link to="/dashboard/calendar">
              <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                  <CalendarDays className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Mon calendrier</h3>
                  <p className="text-sm text-gray-500">Voir mon planning complet</p>
                </div>
              </div>
            </Link>

            <Link to="/dashboard/patients">
              <div className="flex items-center gap-4 p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors cursor-pointer">
                <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Mes patients</h3>
                  <p className="text-sm text-gray-500">Consulter la liste des patients</p>
                </div>
              </div>
            </Link>

            <Link to="/dashboard/availability">
              <div className="flex items-center gap-4 p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors cursor-pointer">
                <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Disponibilités</h3>
                  <p className="text-sm text-gray-500">Gérer mes horaires</p>
                </div>
              </div>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
