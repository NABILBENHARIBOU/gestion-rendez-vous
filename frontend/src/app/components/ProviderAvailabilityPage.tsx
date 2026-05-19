import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import prestataireService from "../../api/prestataireService";
import { authApi } from "../../api/auth";
import type { Disponibilite, Prestataire, Role } from "../../types";

const DAYS_OF_WEEK = [
  { label: "Lundi", value: "lundi" },
  { label: "Mardi", value: "mardi" },
  { label: "Mercredi", value: "mercredi" },
  { label: "Jeudi", value: "jeudi" },
  { label: "Vendredi", value: "vendredi" },
  { label: "Samedi", value: "samedi" },
];

export function ProviderAvailabilityPage() {
  const [role, setRole] = useState<Role | "">("");
  const [providers, setProviders] = useState<Prestataire[]>([]);
  const [selectedProvider, setSelectedProvider] = useState("");
  const [ownProviderId, setOwnProviderId] = useState("");
  const [ownDisponibilites, setOwnDisponibilites] = useState<Disponibilite[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [newSlot, setNewSlot] = useState({
    dayOfWeek: "",
    startTime: "",
    endTime: "",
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

        if (profile.role === "prestataire") {
          const [myProfile, disponibilites] = await Promise.all([
            prestataireService.getMyProfile(),
            prestataireService.getMyDisponibilites(),
          ]);
          const providerId = String(myProfile.id);
          setOwnProviderId(providerId);
          setSelectedProvider(providerId);
          setOwnDisponibilites(disponibilites);
        } else if (providersData.length > 0) {
          setSelectedProvider(String(providersData[0].id));
        }
      } catch (err) {
        console.error("Erreur chargement disponibilités", err);
        setError("Impossible de charger les disponibilités.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const selectedProviderData = useMemo(
    () => providers.find((provider) => String(provider.id) === selectedProvider),
    [providers, selectedProvider],
  );
  const canEdit = role === "prestataire" && selectedProvider === ownProviderId;
  const displayedSlots = canEdit ? ownDisponibilites : selectedProviderData?.disponibilites ?? [];

  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) {
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const created = await prestataireService.addDisponibilite({
        jour_semaine: newSlot.dayOfWeek,
        heure_debut: newSlot.startTime,
        heure_fin: newSlot.endTime,
        actif: true,
      });
      setOwnDisponibilites((current: Disponibilite[]) => [...current, created]);
      setNewSlot({ dayOfWeek: "", startTime: "", endTime: "" });
    } catch (err: any) {
      console.error("Erreur ajout disponibilité", err);
      const apiError = err?.response?.data;
      const message =
        typeof apiError === "string"
          ? apiError
          : Object.values(apiError ?? {}).flat().join(" ") || "Impossible d'ajouter ce créneau.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSlot = async (id: number) => {
    if (!canEdit || !confirm("Êtes-vous sûr de vouloir supprimer ce créneau ?")) {
      return;
    }

    try {
      await prestataireService.deleteDisponibilite(id);
      setOwnDisponibilites((current) => current.filter((slot) => slot.id !== id));
    } catch (err) {
      console.error("Erreur suppression disponibilité", err);
      setError("Impossible de supprimer ce créneau.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-gray-900">Gestion des Disponibilités</h1>
        <p className="text-gray-500 mt-1">
          {role === "prestataire"
            ? "Gérez vos propres créneaux de disponibilité"
            : "Consultez les créneaux de disponibilité des médecins"}
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Créneaux Disponibles</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label>Sélectionner un médecin</Label>
                  <Select value={selectedProvider} onValueChange={setSelectedProvider}>
                    <SelectTrigger className="rounded-lg">
                      <SelectValue placeholder="Choisir un médecin" />
                    </SelectTrigger>
                    <SelectContent>
                      {providers.map((provider) => (
                        <SelectItem key={provider.id} value={String(provider.id)}>
                          {`${provider.prenom} ${provider.nom}`.trim()}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedProvider && (
                  <div className="space-y-3 mt-6">
                    {displayedSlots.length === 0 ? (
                      <p className="text-gray-500 text-center py-8">
                        Aucun créneau disponible pour ce médecin
                      </p>
                    ) : (
                      displayedSlots.map((slot) => (
                        <div
                          key={slot.id}
                          className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                        >
                          <div>
                            <p className="font-medium text-gray-900 capitalize">{slot.jour_semaine}</p>
                            <p className="text-sm text-gray-500">
                              {slot.heure_debut} - {slot.heure_fin}
                            </p>
                          </div>
                          {canEdit && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteSlot(slot.id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{canEdit ? "Ajouter une Disponibilité" : "Vue Hebdomadaire"}</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              </div>
            ) : canEdit ? (
              <form onSubmit={handleAddSlot} className="space-y-4">
                <div className="space-y-2">
                  <Label>Jour de la semaine</Label>
                  <Select
                    value={newSlot.dayOfWeek}
                    onValueChange={(value) => setNewSlot({ ...newSlot, dayOfWeek: value })}
                    required
                  >
                    <SelectTrigger className="rounded-lg">
                      <SelectValue placeholder="Choisir un jour" />
                    </SelectTrigger>
                    <SelectContent>
                      {DAYS_OF_WEEK.map((day) => (
                        <SelectItem key={day.value} value={day.value}>
                          {day.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="startTime">Heure de début</Label>
                    <Input
                      id="startTime"
                      type="time"
                      value={newSlot.startTime}
                      onChange={(e) => setNewSlot({ ...newSlot, startTime: e.target.value })}
                      required
                      className="rounded-lg"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="endTime">Heure de fin</Label>
                    <Input
                      id="endTime"
                      type="time"
                      value={newSlot.endTime}
                      onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })}
                      required
                      className="rounded-lg"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Plus className="w-4 h-4 mr-2" />
                      Ajouter le créneau
                    </>
                  )}
                </Button>
              </form>
            ) : (
              <div className="space-y-2">
                {DAYS_OF_WEEK.map((day) => {
                  const daySlots = displayedSlots.filter((slot) => slot.jour_semaine === day.value);
                  return (
                    <div key={day.value} className="flex items-center gap-3">
                      <div className="w-24 text-sm font-medium text-gray-700">{day.label}</div>
                      <div className="flex-1 flex gap-2 flex-wrap">
                        {daySlots.length === 0 ? (
                          <span className="text-xs text-gray-400">-</span>
                        ) : (
                          daySlots.map((slot) => (
                            <span
                              key={slot.id}
                              className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded"
                            >
                              {slot.heure_debut} - {slot.heure_fin}
                            </span>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
