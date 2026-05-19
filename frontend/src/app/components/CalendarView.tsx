import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, List, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs";
import rendezVousService from "../../api/rendezVousService";
import patientService from "../../api/patiensService";
import prestataireService from "../../api/prestataireService";
import { authApi } from "../../api/auth";
import { mapRendezVousList } from "../lib/rendezVous";
import type { AppointmentViewModel } from "../lib/rendezVous";

export function CalendarView() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<"month" | "week">("month");
  const [appointments, setAppointments] = useState<AppointmentViewModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError("");
      try {
        const profile = await authApi.getMonProfil();
        let mappedAppointments: AppointmentViewModel[] = [];

        if (profile.role === "patient") {
          const providers = await prestataireService.getAll();
          mappedAppointments = mapRendezVousList(await patientService.getMyAppointments(), [], providers);
        } else if (profile.role === "prestataire") {
          mappedAppointments = mapRendezVousList(await prestataireService.getMyRendezVous());
        } else {
          const [rendezVous, patients, providers] = await Promise.all([
            rendezVousService.getAll(),
            patientService.getAll(),
            prestataireService.getAll(),
          ]);
          mappedAppointments = mapRendezVousList(rendezVous, patients, providers);
        }

        setAppointments(mappedAppointments);
      } catch (err) {
        console.error("Erreur chargement calendrier", err);
        setError("Impossible de charger le calendrier.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    return { daysInMonth, startingDayOfWeek, year, month };
  };

  const getWeekDays = (date: Date) => {
    const cursor = new Date(date);
    const day = cursor.getDay();
    const diff = cursor.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(cursor.setDate(diff));
    const days = [];

    for (let index = 0; index < 7; index += 1) {
      const weekDay = new Date(monday);
      weekDay.setDate(monday.getDate() + index);
      days.push(weekDay);
    }

    return days;
  };

  const getAppointmentsForDate = (date: Date) => {
    const dateStr = date.toISOString().split("T")[0];
    return appointments.filter((appointment) => appointment.date === dateStr);
  };

  const { daysInMonth, startingDayOfWeek, year, month } = getDaysInMonth(currentDate);
  const monthName = currentDate.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  const weekDays = getWeekDays(new Date(currentDate));

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const previousWeek = () => {
    const nextDate = new Date(currentDate);
    nextDate.setDate(currentDate.getDate() - 7);
    setCurrentDate(nextDate);
  };

  const nextWeek = () => {
    const nextDate = new Date(currentDate);
    nextDate.setDate(currentDate.getDate() + 7);
    setCurrentDate(nextDate);
  };

  const today = () => {
    setCurrentDate(new Date());
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">Vue Calendrier</h1>
          <p className="text-gray-500 mt-1">Visualisez les rendez-vous</p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="capitalize">{monthName}</CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={today} className="rounded-lg">
                Aujourd'hui
              </Button>
              <Tabs value={view} onValueChange={(value) => setView(value as "month" | "week")}>
                <TabsList className="rounded-lg">
                  <TabsTrigger value="month" className="rounded-lg">
                    <CalendarIcon className="w-4 h-4 mr-2" />
                    Mois
                  </TabsTrigger>
                  <TabsTrigger value="week" className="rounded-lg">
                    <List className="w-4 h-4 mr-2" />
                    Semaine
                  </TabsTrigger>
                </TabsList>
              </Tabs>
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={view === "month" ? previousMonth : previousWeek}
                  className="rounded-lg"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={view === "month" ? nextMonth : nextWeek}
                  className="rounded-lg"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
          ) : view === "month" ? (
            <div className="grid grid-cols-7 gap-2">
              {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map((day) => (
                <div key={day} className="text-center font-semibold text-sm text-gray-600 py-2">
                  {day}
                </div>
              ))}

              {Array.from({ length: startingDayOfWeek === 0 ? 6 : startingDayOfWeek - 1 }).map(
                (_, index) => (
                  <div key={`empty-${index}`} className="p-2 min-h-24 bg-gray-50 rounded-lg" />
                ),
              )}

              {Array.from({ length: daysInMonth }).map((_, index) => {
                const day = index + 1;
                const date = new Date(year, month, day);
                const dailyAppointments = getAppointmentsForDate(date);
                const isCurrentDay = date.toDateString() === new Date().toDateString();

                return (
                  <div
                    key={day}
                    className={`p-2 min-h-24 border rounded-lg ${
                      isCurrentDay ? "bg-blue-50 border-blue-300" : "bg-white border-gray-200"
                    } hover:shadow-md transition-shadow`}
                  >
                    <div
                      className={`text-sm font-medium mb-1 ${
                        isCurrentDay ? "text-blue-600" : "text-gray-900"
                      }`}
                    >
                      {day}
                    </div>
                    <div className="space-y-1">
                      {dailyAppointments.slice(0, 3).map((appointment) => (
                        <div
                          key={appointment.id}
                          className="text-xs p-1 bg-blue-100 text-blue-700 rounded truncate"
                          title={`${appointment.time} - ${appointment.patientName}`}
                        >
                          {appointment.time} {appointment.patientName.split(" ")[0]}
                        </div>
                      ))}
                      {dailyAppointments.length > 3 && (
                        <div className="text-xs text-gray-500">+{dailyAppointments.length - 3}</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              {weekDays.map((date, index) => {
                const dailyAppointments = getAppointmentsForDate(date);
                const isCurrentDay = date.toDateString() === new Date().toDateString();
                const dayName = date.toLocaleDateString("fr-FR", { weekday: "long" });

                return (
                  <div
                    key={index}
                    className={`p-4 border rounded-lg ${
                      isCurrentDay ? "bg-blue-50 border-blue-300" : "bg-white border-gray-200"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className={`font-semibold capitalize ${isCurrentDay ? "text-blue-600" : "text-gray-900"}`}>
                          {dayName}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {date.toLocaleDateString("fr-FR", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                      <span className="text-sm text-gray-500">{dailyAppointments.length} rendez-vous</span>
                    </div>
                    {dailyAppointments.length === 0 ? (
                      <p className="text-sm text-gray-400">Aucun rendez-vous</p>
                    ) : (
                      <div className="space-y-2">
                        {dailyAppointments.map((appointment) => (
                          <div
                            key={appointment.id}
                            className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                          >
                            <div className="flex-1">
                              <p className="font-medium text-gray-900">{appointment.patientName}</p>
                              <p className="text-sm text-gray-500">{appointment.reason}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-medium text-blue-600">{appointment.time}</p>
                              <p className="text-xs text-gray-500">{appointment.providerName}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
