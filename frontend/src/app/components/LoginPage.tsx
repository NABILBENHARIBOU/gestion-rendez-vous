import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { Activity, ArrowLeft } from "lucide-react"; // Ajout de ArrowLeft
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { authApi } from "../../api/auth";

import toast from 'react-hot-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";

export function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authApi.login({ username, password });
      console.log("Réponse du serveur:", res);

      if (res.access) {
        localStorage.setItem('access_token', res.access);
        localStorage.setItem('refresh_token', res.refresh);

        // On vérifie la structure pour extraire le rôle
        const role = res.user?.role || 'default'; 
        
        toast.success('Connexion réussie !');

        switch (role) {
          case 'admin': navigate('/dashboard'); break;
          case 'patient': navigate('/dashboard/patient'); break;
          case 'prestataire': navigate('/dashboard/prestataire'); break;
          default: navigate('/dashboard');
        }
      }
    } catch (error: any) {
      console.error("Détail de l'erreur:", error.response?.data || error.message);
      toast.error('Erreur de connexion. Vérifiez vos identifiants.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center p-4">
      <Card className="w-full max-w-md relative">
        {/* Lien de retour vers l'accueil ou la page précédente */}
        <div className="absolute left-4 top-4">
          <Link 
            to="/" 
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour
          </Link>
        </div>

        <CardHeader className="text-center space-y-4 pt-10">
          <div className="mx-auto w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
            <Activity className="w-8 h-8 text-white" />
          </div>
          <div>
            <CardTitle className="text-2xl">Plateforme Médicale</CardTitle>
            <CardDescription>Gestion des Rendez-vous</CardDescription>
          </div>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">

            <div className="space-y-2">
              <Label htmlFor="username">Nom d'utilisateur</Label>
              <Input
                id="username"
                type="text"
                placeholder="nom d'utilisateur"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="username"
                className="rounded-lg"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="rounded-lg"
              />
            </div>

            <Button
              type="submit"
              className="w-full rounded-lg bg-blue-600 hover:bg-blue-700"
            >
              Se connecter
            </Button>

            <div className="text-center pt-2">
              <p className="text-sm text-gray-600">
                Pas encore de compte ?{" "}
                <Link to="/register" className="text-blue-600 font-medium hover:underline">
                  Créer un compte
                </Link>
              </p>
            </div>

          </form>
        </CardContent>
      </Card>
    </div>
  );
}