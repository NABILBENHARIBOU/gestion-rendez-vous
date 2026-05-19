import { useEffect, useState } from "react";
import { Loader2, RefreshCcw, Search, ShieldCheck, UserRound, UserRoundCog } from "lucide-react";
import adminUsersService from "../../api/adminUsersService";
import type { Role, Utilisateur } from "../../types";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";

const roleOptions: Array<{ value: Role; label: string }> = [
  { value: "admin", label: "Administrateur" },
  { value: "patient", label: "Patient" },
  { value: "prestataire", label: "Prestataire" },
];

const roleLabels: Record<Role, string> = {
  admin: "Administrateur",
  patient: "Patient",
  prestataire: "Prestataire",
};

const roleIcons: Record<Role, typeof ShieldCheck> = {
  admin: ShieldCheck,
  patient: UserRound,
  prestataire: UserRoundCog,
};

export function UsersManagementPage() {
  const [users, setUsers] = useState<Utilisateur[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [busyUserIds, setBusyUserIds] = useState<number[]>([]);

  useEffect(() => {
    void fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await adminUsersService.getAll();
      setUsers(data);
    } catch (err) {
      console.error("Erreur chargement utilisateurs admin", err);
      setError("Impossible de charger les comptes utilisateurs.");
    } finally {
      setLoading(false);
    }
  };

  const setBusy = (id: number, value: boolean) => {
    setBusyUserIds((prev) => (value ? [...prev, id] : prev.filter((item) => item !== id)));
  };

  const handleToggleActive = async (user: Utilisateur) => {
    setBusy(user.id, true);
    try {
      const response = await adminUsersService.toggleActive(user.id);
      setUsers((prev) =>
        prev.map((item) =>
          item.id === user.id ? { ...item, is_active: response.is_active } : item,
        ),
      );
    } catch (err) {
      console.error("Erreur changement statut compte", err);
      alert("Impossible de modifier le statut du compte.");
    } finally {
      setBusy(user.id, false);
    }
  };

  const handleRoleChange = async (user: Utilisateur, role: Role) => {
    const previousRole = user.role;
    setUsers((prev) =>
      prev.map((item) => (item.id === user.id ? { ...item, role } : item)),
    );
    setBusy(user.id, true);
    try {
      await adminUsersService.changeRole(user.id, role);
    } catch (err) {
      console.error("Erreur changement role", err);
      setUsers((prev) =>
        prev.map((item) => (item.id === user.id ? { ...item, role: previousRole } : item)),
      );
      alert("Impossible de modifier le rôle.");
    } finally {
      setBusy(user.id, false);
    }
  };

  const filteredUsers = users.filter((user) =>
    [
      user.username,
      user.email,
      user.first_name,
      user.last_name,
      roleLabels[user.role],
    ]
      .join(" ")
      .toLowerCase()
      .includes(searchTerm.toLowerCase()),
  );

  const activeUsers = users.filter((user) => user.is_active).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">Gestion des Comptes</h1>
          <p className="mt-1 text-gray-500">
            {loading ? "Chargement..." : `${users.length} compte(s), ${activeUsers} actif(s)`}
          </p>
        </div>

        <Button variant="outline" onClick={() => void fetchUsers()} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCcw className="h-4 w-4" />}
          Actualiser
        </Button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <CardTitle>Utilisateurs</CardTitle>
            <div className="relative w-full md:max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Rechercher un compte..."
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Utilisateur</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Rôle</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="py-8 text-center text-gray-500">
                        Aucun compte trouvé
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredUsers.map((user) => {
                      const RoleIcon = roleIcons[user.role];
                      const isBusy = busyUserIds.includes(user.id);
                      const fullName = `${user.first_name} ${user.last_name}`.trim();

                      return (
                        <TableRow key={user.id}>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-medium text-gray-900">
                                {fullName || user.username}
                              </span>
                              <span className="text-sm text-gray-500">@{user.username}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <span>{user.email || "Email non renseigné"}</span>
                              <span className="text-sm text-gray-500">
                                {user.telephone || "Téléphone non renseigné"}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex min-w-[180px] items-center gap-2">
                              <RoleIcon className="h-4 w-4 text-gray-500" />
                              <Select
                                value={user.role}
                                onValueChange={(value) => void handleRoleChange(user, value as Role)}
                                disabled={isBusy}
                              >
                                <SelectTrigger className="w-full">
                                  <SelectValue placeholder="Choisir un rôle" />
                                </SelectTrigger>
                                <SelectContent>
                                  {roleOptions.map((option) => (
                                    <SelectItem key={option.value} value={option.value}>
                                      {option.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={user.is_active ? "secondary" : "outline"}
                              className={
                                user.is_active
                                  ? "border-green-200 bg-green-50 text-green-700"
                                  : "border-gray-200 bg-gray-50 text-gray-600"
                              }
                            >
                              {user.is_active ? "Actif" : "Inactif"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant={user.is_active ? "outline" : "default"}
                              size="sm"
                              onClick={() => void handleToggleActive(user)}
                              disabled={isBusy}
                              className={user.is_active ? "" : "bg-blue-600 hover:bg-blue-700"}
                            >
                              {isBusy ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : user.is_active ? (
                                "Désactiver"
                              ) : (
                                "Activer"
                              )}
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })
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
