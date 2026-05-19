import { useEffect, useMemo, useState } from "react";
import { Calendar, Clock, Loader2 } from "lucide-react";
import { Link } from "react-router";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { PatientAppointmentsList } from "./PatientAppointmentsList";
import patientService from "../../api/patiensService";
import prestataireService from "../../api/prestataireService";
import { mapRendezVousList, sortAppointments } from "../lib/rendezVous";
import type { AppointmentViewModel } from "../lib/rendezVous";

export function PatientAppointmentsPage() {
  const [appointments, setAppointments] = useState<AppointmentViewModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError("");
      try {
        const [rendezVous, providers] = await Promise.all([
          patientService.getMyAppointments(),
          prestataireService.getAll(),
        ]);
        setAppointments(sortAppointments(mapRendezVousList(rendezVous, [], providers)));
      } catch (err) {
        console.error("Erreur chargement rendez-vous patient", err);
        setError("Impossible de charger vos rendez-vous.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const today = new Date().toISOString().split("T")[0];
  const upcomingAppointments = useMemo(
    () => appointments.filter((appointment) => appointment.date >= today),
    [appointments, today],
  );
  const pastAppointments = useMemo(
    () => appointments.filter((appointment) => appointment.date < today),
    [appointments, today],
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">Mes rendez-vous</h1>
          <p className="mt-1 text-gray-500">Consultez l'historique et vos rendez-vous a venir</p>
        </div>
        <Link to="/dashboard/appointments/new">
          <Button className="rounded-lg bg-blue-600 hover:bg-blue-700">
            Prendre rendez-vous
          </Button>
        </Link>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-gray-500">Rendez-vous a venir</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900">
                {loading ? "..." : upcomingAppointments.length}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50">
              <Calendar className="h-6 w-6 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-gray-500">Rendez-vous passes</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900">
                {loading ? "..." : pastAppointments.length}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100">
              <Clock className="h-6 w-6 text-gray-700" />
            </div>
          </CardContent>
        </Card>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      ) : (
        <>
          <PatientAppointmentsList
            appointments={upcomingAppointments}
            title="Rendez-vous a venir"
            emptyMessage="Vous n'avez aucun rendez-vous a venir"
            showViewAll={false}
          />

          <PatientAppointmentsList
            appointments={pastAppointments}
            title="Historique des rendez-vous"
            emptyMessage="Vous n'avez aucun rendez-vous passe"
            showViewAll={false}
          />
        </>
      )}
    </div>
  );
}
