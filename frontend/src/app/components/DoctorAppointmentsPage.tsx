import { useEffect, useMemo, useState } from "react";
import { Calendar, Clock, User, Loader2 } from "lucide-react";
import { Link } from "react-router";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import prestataireService from "../../api/prestataireService";
import rendezVousService from "../../api/rendezVousService";
import { mapRendezVousList, sortAppointments } from "../lib/rendezVous";
import type { AppointmentViewModel } from "../lib/rendezVous";
import { AppointmentStatusBadge } from "./AppointmentStatusBadge";
import { AppointmentStatusActions } from "./AppointmentStatusActions";

export function DoctorAppointmentsPage() {
  const [appointments, setAppointments] = useState<AppointmentViewModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError("");
      try {
        const rendezVous = await prestataireService.getMyRendezVous();
        setAppointments(sortAppointments(mapRendezVousList(rendezVous)));
      } catch (err) {
        console.error("Erreur chargement rendez-vous prestataire", err);
        setError("Impossible de charger vos rendez-vous.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const today = new Date().toISOString().split("T")[0];
  const todayAppointments = useMemo(
    () => appointments.filter((appointment) => appointment.date === today),
    [appointments, today],
  );
  const upcomingAppointments = useMemo(
    () => appointments.filter((appointment) => appointment.date > today),
    [appointments, today],
  );
  const pastAppointments = useMemo(
    () => appointments.filter((appointment) => appointment.date < today),
    [appointments, today],
  );

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const handleStatusChange = async (appointmentId: number, status: "confirme" | "annule") => {
    setUpdatingId(appointmentId);
    setError("");

    try {
      const updated = await rendezVousService.updateStatus(appointmentId, status);
      const updatedAppointment = mapRendezVousList([updated])[0];
      setAppointments((current) =>
        current.map((appointment) =>
          appointment.id === appointmentId ? updatedAppointment : appointment,
        ),
      );
    } catch (err) {
      console.error("Erreur mise à jour statut rendez-vous", err);
      setError("Impossible de mettre à jour le statut de ce rendez-vous.");
    } finally {
      setUpdatingId(null);
    }
  };

  const renderAppointments = (items: AppointmentViewModel[], emptyMessage: string) => {
    if (items.length === 0) {
      return <p className="py-8 text-center text-gray-500">{emptyMessage}</p>;
    }

    return (
      <div className="space-y-3">
        {items.map((appointment) => (
          <div
            key={appointment.id}
            className="flex flex-col gap-4 rounded-lg border border-gray-200 bg-gray-50 p-4 md:flex-row md:items-center md:justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-gray-400" />
                <p className="font-medium text-gray-900">{appointment.patientName}</p>
                <AppointmentStatusBadge status={appointment.status} />
              </div>
              <p className="text-sm text-gray-600">{appointment.reason}</p>
            </div>

            <div className="space-y-2 text-sm text-gray-600 md:text-right">
              <div className="flex items-center gap-2 md:justify-end">
                <Calendar className="h-4 w-4 text-gray-400" />
                <span className="capitalize">{formatDate(appointment.date)}</span>
              </div>
              <div className="flex items-center gap-2 md:justify-end">
                <Clock className="h-4 w-4 text-gray-400" />
                <span>{appointment.time}</span>
              </div>
              <div className="md:ml-auto md:flex md:justify-end">
                <AppointmentStatusActions
                  loading={updatingId === appointment.id}
                  onChange={(status) => handleStatusChange(appointment.id, status)}
                  status={appointment.status}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">Mes rendez-vous</h1>
          <p className="mt-1 text-gray-500">Suivez vos consultations du jour et a venir</p>
        </div>
        <Link to="/dashboard/calendar">
          <Button className="rounded-lg bg-blue-600 hover:bg-blue-700">
            Voir mon calendrier
          </Button>
        </Link>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-gray-500">Aujourd'hui</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900">
                {loading ? "..." : todayAppointments.length}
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
              <p className="text-sm text-gray-500">A venir</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900">
                {loading ? "..." : upcomingAppointments.length}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-orange-50">
              <Clock className="h-6 w-6 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-gray-500">Passes</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900">
                {loading ? "..." : pastAppointments.length}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100">
              <User className="h-6 w-6 text-gray-700" />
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
          <Card>
            <CardHeader>
              <CardTitle>Consultations du jour</CardTitle>
            </CardHeader>
            <CardContent>
              {renderAppointments(todayAppointments, "Aucune consultation prevue aujourd'hui")}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Prochains rendez-vous</CardTitle>
            </CardHeader>
            <CardContent>
              {renderAppointments(upcomingAppointments, "Aucun rendez-vous a venir")}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
