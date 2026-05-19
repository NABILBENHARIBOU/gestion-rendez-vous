import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, Search, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import {
  Table, TableBody, TableCell,
  TableHead, TableHeader, TableRow,
} from "./ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import patientService from "../../api/patiensService";
import { rendezVousService } from "../../api/patiensService";
import type { Patient } from "../../types";

const FORM_INIT = { prenom: "", nom: "", telephone: "", email: "" };

interface PatientsPageProps {
  role: "admin" | "prestataire";
}

export function PatientsPage({ role }: PatientsPageProps) {
  const isAdmin = role === "admin";

  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [formData, setFormData] = useState(FORM_INIT);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    setLoading(true);
    setError("");
    try {
      // Admin → tous les patients | Prestataire → ses patients uniquement
      const res = isAdmin
        ? await patientService.getAll()
        : await rendezVousService.getMesPatients();
      setPatients(res);
    } catch {
      setError("Impossible de charger les patients.");
    } finally {
      setLoading(false);
    }
  };

  const filteredPatients = patients.filter((p) =>
    [p.prenom, p.nom, p.email, p.telephone]
      .join(" ")
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const handleAdd = () => {
    setEditingPatient(null);
    setFormData(FORM_INIT);
    setIsDialogOpen(true);
  };

  const handleEdit = (patient: Patient) => {
    setEditingPatient(patient);
    setFormData({
      prenom: patient.prenom,
      nom: patient.nom,
      telephone: patient.telephone,
      email: patient.email,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Supprimer ce patient ?")) return;
    try {
      await patientService.deleteById(id);
      setPatients((prev) => prev.filter((p) => p.id !== id));
    } catch {
      alert("Erreur lors de la suppression.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingPatient) {
        const updated = await patientService.updateMyProfile(editingPatient.id, formData);
        setPatients((prev) =>
          prev.map((p) => (p.id === editingPatient.id ? updated : p))
        );
      } else {
        const created = await patientService.create(formData);
        setPatients((prev) => [...prev, created]);
      }
      setIsDialogOpen(false);
    } catch (err: unknown) {
      const data = (err as { response?: { data?: Record<string, string[]> } }).response?.data;
      const msg = Object.values(data ?? {}).flat().join(" ");
      alert(msg || "Erreur lors de la sauvegarde.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">
            {isAdmin ? "Gestion des Patients" : "Mes Patients"}
          </h1>
          <p className="text-gray-500 mt-1">
            {loading ? "Chargement..." : `${patients.length} patient(s)`}
          </p>
        </div>

        {/* Bouton Ajouter : visible uniquement pour l'admin */}
        {isAdmin && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={handleAdd} className="bg-blue-600 hover:bg-blue-700 rounded-lg">
                <Plus className="w-4 h-4 mr-2" />
                Ajouter un patient
              </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>
                  {editingPatient ? "Modifier le patient" : "Ajouter un patient"}
                </DialogTitle>
              </DialogHeader>

              <form onSubmit={handleSubmit} className="space-y-4">
                {(["prenom", "nom", "telephone", "email"] as const).map((field) => (
                  <div key={field} className="space-y-2">
                    <Label htmlFor={field}>
                      {{ prenom: "Prénom", nom: "Nom", telephone: "Téléphone", email: "Email" }[field]}
                    </Label>
                    <Input
                      id={field}
                      type={field === "email" ? "email" : field === "telephone" ? "tel" : "text"}
                      value={formData[field]}
                      onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                      required
                      className="rounded-lg"
                    />
                  </div>
                ))}

                <div className="flex justify-end gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                    className="rounded-lg"
                  >
                    Annuler
                  </Button>
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="bg-blue-600 hover:bg-blue-700 rounded-lg"
                  >
                    {submitting
                      ? <Loader2 className="w-4 h-4 animate-spin" />
                      : editingPatient ? "Modifier" : "Ajouter"
                    }
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* ERREUR */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* TABLE */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Liste des Patients</CardTitle>
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Rechercher un patient..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 rounded-lg"
              />
            </div>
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
                    <TableHead>Prénom</TableHead>
                    <TableHead>Nom</TableHead>
                    <TableHead>Téléphone</TableHead>
                    <TableHead>Email</TableHead>
                    {/* Colonne Actions : uniquement pour l'admin */}
                    {isAdmin && <TableHead className="text-right">Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPatients.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={isAdmin ? 5 : 4} className="text-center text-gray-500 py-8">
                        Aucun patient trouvé
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredPatients.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell>{p.prenom}</TableCell>
                        <TableCell>{p.nom}</TableCell>
                        <TableCell>{p.telephone}</TableCell>
                        <TableCell>{p.email}</TableCell>
                        {/* Boutons Modifier / Supprimer : uniquement pour l'admin */}
                        {isAdmin && (
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEdit(p)}
                                className="rounded-lg"
                              >
                                <Pencil className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(p.id)}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        )}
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