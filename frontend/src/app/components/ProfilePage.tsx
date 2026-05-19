import { useState, useEffect } from "react";
import { User, Mail, Phone, Lock, Save } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { authApi } from "../../api/auth"; // ✅ import authApi
import toast from "react-hot-toast";

const getRoleLabel = (role: string) => {
  switch (role) {
    case "admin": return "Administrateur";
    case "patient": return "Patient";
    case "prestataire": return "Prestataire";
    default: return role;
  }
}

export function ProfilePage() {
  const [profileData, setProfileData] = useState({
    username: "",
    firstName: "",
    lastName: "",
    email: "",
    telephone: "",
    role: "",
  });

  const [passwordData, setPasswordData] = useState({
    ancien_password: "",
    nouveau_password: "",
    nouveau_password2: "",
  });

  const [loading, setLoading] = useState(true);

  // ✅ Charger le profil depuis le backend
  useEffect(() => {
    const fetchProfil = async () => {
      try {
        const data = await authApi.getMonProfil()
        setProfileData({
          username: data.username || "",
          firstName: data.first_name || "",
          lastName: data.last_name || "",
          email: data.email || "",
          telephone: data.telephone || "",
          role: data.role || "",
        })
      } catch {
        toast.error("Erreur lors du chargement du profil.")
      } finally {
        setLoading(false)
      }
    }
    fetchProfil()
  }, [])

  // ✅ Mettre à jour le profil
  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await authApi.updateMonProfil({
        first_name: profileData.firstName,
        last_name: profileData.lastName,
        email: profileData.email,
        telephone: profileData.telephone,
      })
      toast.success("Profil mis à jour avec succès !")
    } catch (error: any) {
      const errors = error.response?.data
      if (errors?.email) {
        toast.error("Cet email est déjà utilisé.")
      } else {
        toast.error("Erreur lors de la mise à jour du profil.")
      }
    }
  };

  // ✅ Changer le mot de passe
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordData.nouveau_password !== passwordData.nouveau_password2) {
      toast.error("Les nouveaux mots de passe ne correspondent pas !")
      return;
    }
    try {
      await authApi.changePassword({
        ancien_password: passwordData.ancien_password,
        nouveau_password: passwordData.nouveau_password,
        nouveau_password2: passwordData.nouveau_password2,
      })
      toast.success("Mot de passe modifié avec succès !")
      setPasswordData({ ancien_password: "", nouveau_password: "", nouveau_password2: "" })
    } catch {
      toast.error("Ancien mot de passe incorrect.")
    }
  };

  const initials = `${profileData.firstName?.[0] || ''}${profileData.lastName?.[0] || ''}`.toUpperCase() || profileData.username?.[0]?.toUpperCase() || '?'

  if (loading) return <div className="text-gray-500 p-8">Chargement...</div>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-gray-900">Mon Profil</h1>
        <p className="text-gray-500 mt-1">Gérez vos informations personnelles</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <Card className="lg:col-span-1">
          <CardHeader className="text-center">
            <div className="mx-auto w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <span className="text-3xl font-medium text-blue-700">{initials}</span>
            </div>
            <CardTitle>{profileData.firstName} {profileData.lastName}</CardTitle>
            <CardDescription>{profileData.username}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 text-sm">
              <Mail className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600">{profileData.email}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Phone className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600">{profileData.telephone || 'Non renseigné'}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <User className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600">{getRoleLabel(profileData.role)}</span>
            </div>
          </CardContent>
        </Card>

        {/* Settings */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Paramètres du compte</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="profile" className="w-full">
              <TabsList className="grid w-full grid-cols-2 rounded-lg">
                <TabsTrigger value="profile" className="rounded-lg">
                  Informations personnelles
                </TabsTrigger>
                <TabsTrigger value="security" className="rounded-lg">
                  Sécurité
                </TabsTrigger>
              </TabsList>

              <TabsContent value="profile" className="space-y-4 mt-6">
                <form onSubmit={handleProfileSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">Prénom</Label>
                      <Input
                        id="firstName"
                        value={profileData.firstName}
                        onChange={(e) => setProfileData({ ...profileData, firstName: e.target.value })}
                        required
                        className="rounded-lg"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Nom</Label>
                      <Input
                        id="lastName"
                        value={profileData.lastName}
                        onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })}
                        required
                        className="rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={profileData.email}
                      onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                      required
                      className="rounded-lg"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="telephone">Téléphone</Label>
                    <Input
                      id="telephone"
                      type="tel"
                      value={profileData.telephone}
                      onChange={(e) => setProfileData({ ...profileData, telephone: e.target.value })}
                      className="rounded-lg"
                    />
                  </div>

                  {/* ✅ Rôle en lecture seule */}
                  <div className="space-y-2">
                    <Label>Rôle</Label>
                    <Input
                      value={getRoleLabel(profileData.role)}
                      disabled
                      className="rounded-lg bg-gray-50 text-gray-500"
                    />
                  </div>

                  <div className="flex justify-end">
                    <Button type="submit" className="bg-blue-600 hover:bg-blue-700 rounded-lg">
                      <Save className="w-4 h-4 mr-2" />
                      Enregistrer les modifications
                    </Button>
                  </div>
                </form>
              </TabsContent>

              <TabsContent value="security" className="space-y-4 mt-6">
                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="ancien_password">Mot de passe actuel</Label>
                    <Input
                      id="ancien_password"
                      type="password"
                      value={passwordData.ancien_password}
                      onChange={(e) => setPasswordData({ ...passwordData, ancien_password: e.target.value })}
                      required
                      className="rounded-lg"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="nouveau_password">Nouveau mot de passe</Label>
                    <Input
                      id="nouveau_password"
                      type="password"
                      value={passwordData.nouveau_password}
                      onChange={(e) => setPasswordData({ ...passwordData, nouveau_password: e.target.value })}
                      required
                      minLength={8}
                      className="rounded-lg"
                    />
                    <p className="text-xs text-gray-500">Minimum 8 caractères</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="nouveau_password2">Confirmer le nouveau mot de passe</Label>
                    <Input
                      id="nouveau_password2"
                      type="password"
                      value={passwordData.nouveau_password2}
                      onChange={(e) => setPasswordData({ ...passwordData, nouveau_password2: e.target.value })}
                      required
                      minLength={8}
                      className="rounded-lg"
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button type="submit" className="bg-blue-600 hover:bg-blue-700 rounded-lg">
                      <Lock className="w-4 h-4 mr-2" />
                      Changer le mot de passe
                    </Button>
                  </div>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}