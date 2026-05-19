import { Calendar, Clock, Stethoscope } from "lucide-react";
import { Link } from "react-router";
import type { AppointmentViewModel } from "../lib/rendezVous";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { AppointmentStatusBadge } from "./AppointmentStatusBadge";

interface PatientAppointmentsListProps {
  appointments: AppointmentViewModel[];
  title?: string;
  emptyMessage?: string;
  maxItems?: number;
  showViewAll?: boolean;
}

export function PatientAppointmentsList({
  appointments,
  title = "Mes rendez-vous",
  emptyMessage = "Vous n'avez aucun rendez-vous planifie",
  maxItems,
  showViewAll = true,
}: PatientAppointmentsListProps) {
  const displayedAppointments =
    typeof maxItems === "number" ? appointments.slice(0, maxItems) : appointments;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const isToday = (dateStr: string) => dateStr === new Date().toISOString().split("T")[0];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <CardTitle>{title}</CardTitle>
          {showViewAll && (
            <Link to="/dashboard/patient/appointments">
              <Button variant="ghost" size="sm" className="rounded-lg">
                Voir tout
              </Button>
            </Link>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {displayedAppointments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <Calendar className="mb-3 h-12 w-12 text-gray-300" />
            <p className="text-gray-500">{emptyMessage}</p>
            <Link to="/dashboard/appointments/new">
              <Button className="mt-4 rounded-lg bg-blue-600 hover:bg-blue-700">
                Prendre un rendez-vous
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {displayedAppointments.map((appointment) => (
              <div
                key={appointment.id}
                className="rounded-xl border border-gray-200 bg-white p-4 transition-colors hover:bg-gray-50"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Stethoscope className="h-4 w-4 text-blue-600" />
                      <p className="font-semibold text-gray-900">{appointment.providerName}</p>
                      <AppointmentStatusBadge status={appointment.status} />
                      {isToday(appointment.date) && (
                        <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                          Aujourd'hui
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-500">
                      {appointment.providerSpecialty || "Spécialité non renseignée"}
                    </p>
                    <p className="text-sm text-gray-700">{appointment.reason}</p>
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
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
