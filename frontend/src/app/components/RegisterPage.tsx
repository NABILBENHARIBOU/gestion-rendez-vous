import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { Activity, ArrowLeft, User, UserCheck, Shield } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { authApi } from "../../api/auth";
import toast from "react-hot-toast";

export function RegisterPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2>(1);

  const [formData, setFormData] = useState({
    username: "",
    first_name: "",
    last_name: "",
    email: "",
    telephone: "",
    role: "",
    specialite: "",
    password: "",
    password2: "",
  });

  const [error, setError] = useState("");

  const ROLES = [
    { value: "patient", label: "Patient", color: "#0ea5e9", icon: <User className="w-6 h-6 text-white" /> },
    { value: "prestataire", label: "Prestataire", color: "#10b981", icon: <UserCheck className="w-6 h-6 text-white" /> },
    { value: "admin", label: "Admin", color: "#8b5cf6", icon: <Shield className="w-6 h-6 text-white" /> },
  ];

  const goToStep2 = () => {
    if (
      !formData.username ||
      !formData.first_name ||
      !formData.last_name ||
      !formData.email ||
      !formData.telephone ||
      !formData.role ||
      (formData.role === "prestataire" && !formData.specialite)
    ) {
      setError("Veuillez remplir tous les champs requis.");
      return;
    }
    setError("");
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.password2) {
      const msg = "Les mots de passe ne correspondent pas !"
      setError(msg)
      toast.error(msg)
      return;
    }

    if (formData.password.length < 8) {
      const msg = "Le mot de passe doit contenir au moins 8 caractères !"
      setError(msg)
      toast.error(msg)
      return;
    }

    try {
      const json = await authApi.register(formData);

      localStorage.setItem("access_token", json.access);
      localStorage.setItem("refresh_token", json.refresh);

      toast.success("Compte créé avec succès !")
      navigate('/login')

    } catch (err: any) {
      const data = err?.response?.data
      if (data) {
        const messages = Object.entries(data)
          .map(([field, msgs]) => {
            const label: Record<string, string> = {
              username: "Nom d'utilisateur",
              email: "Email",
              password: "Mot de passe",
              telephone: "Téléphone",
            }
            return `${label[field] || field} : ${(msgs as string[]).join(', ')}`
          })
          .join('\n')
        setError(messages)
        toast.error("Veuillez corriger les erreurs du formulaire.")
      } else {
        setError("Erreur lors de l'inscription.")
        toast.error("Erreur lors de l'inscription.")
      }
    }
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-indigo-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl rounded-3xl border border-sky-200/80 bg-white/80 backdrop-blur shadow-xl">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-sm">
            <Activity className="w-8 h-8 text-white" />
          </div>
          <div>
            <CardTitle className="text-2xl">
              {step === 1 ? "Créer un compte" : "Sécuriser le compte"}
            </CardTitle>
            <CardDescription>
              {step === 1
                ? "Renseignez vos informations"
                : "Choisissez un mot de passe solide"}
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* ── ÉTAPE 1 ── */}
            {step === 1 && (
              <>
                {/* Choix du rôle avec cartes */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                  {ROLES.map((r) => (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, role: r.value })}
                      className={`flex flex-col items-center justify-center p-5 rounded-2xl transition-all border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${
                        formData.role === r.value
                          ? "shadow-md"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                      aria-pressed={formData.role === r.value}
                      style={{
                        borderColor: formData.role === r.value ? r.color : "#e5e7eb",
                        backgroundColor: formData.role === r.value ? r.color + "1A" : "#fff",
                      }}
                    >
                      <div className="w-12 h-12 rounded-full flex items-center justify-center mb-2" style={{ backgroundColor: r.color }}>
                        {r.icon}
                      </div>
                      <span className="font-semibold">{r.label}</span>
                    </button>
                  ))}
                </div>

                {/* Username */}
                <div className="space-y-2">
                  <Label>Nom d'utilisateur *</Label>
                  <Input
                    value={formData.username}
                    onChange={(e) =>
                      setFormData({ ...formData, username: e.target.value })
                    }
                    required
                    className="rounded-2xl bg-slate-50 border-slate-200 focus-visible:border-slate-200 focus-visible:ring-indigo-500"
                  />
                </div>

                {/* Prénom / Nom */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Prénom *</Label>
                    <Input
                      value={formData.first_name}
                      onChange={(e) =>
                        setFormData({ ...formData, first_name: e.target.value })
                      }
                      required
                      className="rounded-2xl bg-slate-50 border-slate-200 focus-visible:border-slate-200 focus-visible:ring-indigo-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Nom *</Label>
                    <Input
                      value={formData.last_name}
                      onChange={(e) =>
                        setFormData({ ...formData, last_name: e.target.value })
                      }
                      required
                      className="rounded-2xl bg-slate-50 border-slate-200 focus-visible:border-slate-200 focus-visible:ring-indigo-500"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <Label>Email *</Label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    required
                    className="rounded-2xl bg-slate-50 border-slate-200 focus-visible:border-slate-200 focus-visible:ring-indigo-500"
                  />
                </div>

                {/* Téléphone */}
                <div className="space-y-2">
                  <Label>Téléphone *</Label>
                  <Input
                    value={formData.telephone}
                    onChange={(e) =>
                      setFormData({ ...formData, telephone: e.target.value })
                    }
                    required
                    className="rounded-2xl bg-slate-50 border-slate-200 focus-visible:border-slate-200 focus-visible:ring-indigo-500"
                  />
                </div>

                {/* Spécialité */}
                {formData.role === "prestataire" && (
                  <div className="space-y-2">
                    <Label>Spécialité *</Label>
                    <Input
                      value={formData.specialite}
                      onChange={(e) =>
                        setFormData({ ...formData, specialite: e.target.value })
                      }
                      placeholder="Médecine générale..."
                      className="rounded-2xl bg-slate-50 border-slate-200 focus-visible:border-slate-200 focus-visible:ring-indigo-500"
                    />
                  </div>
                )}

                {/* Error */}
                {error && (
                  <div className="bg-red-50 text-red-700 border border-red-200 p-3 rounded-2xl text-sm">
                    {error}
                  </div>
                )}

                <Button
                  type="button"
                  onClick={goToStep2}
                  className="w-full rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-sm"
                >
                  Continuer →
                </Button>
              </>
            )}

            {/* ── ÉTAPE 2 ── */}
            {step === 2 && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Mot de passe *</Label>
                    <Input
                      type="password"
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                      required
                      className="rounded-2xl bg-slate-50 border-slate-200 focus-visible:border-slate-200 focus-visible:ring-indigo-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Confirmer le mot de passe *</Label>
                    <Input
                      type="password"
                      value={formData.password2}
                      onChange={(e) =>
                        setFormData({ ...formData, password2: e.target.value })
                      }
                      required
                      className="rounded-2xl bg-slate-50 border-slate-200 focus-visible:border-slate-200 focus-visible:ring-indigo-500"
                    />
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <div className="bg-red-50 text-red-700 border border-red-200 p-3 rounded-2xl text-sm">
                    {error}
                  </div>
                )}

                <div className="flex gap-4">
                  <Button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex-1 rounded-2xl bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-200"
                  >
                    ← Retour
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-sm"
                  >
                    Créer mon compte
                  </Button>
                </div>
              </>
            )}

            {/* Login link */}
            <div className="text-center mt-4">
              <Link
                to="/login"
                className="text-sm text-indigo-700 hover:text-indigo-800 hover:underline inline-flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Déjà un compte ? Se connecter
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}