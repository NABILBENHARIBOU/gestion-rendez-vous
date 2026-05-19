import { Link } from "react-router";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Calendar,
  Users,
  Clock,
  Shield,
  BarChart3,
  CheckCircle,
  ArrowRight,
} from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { authApi } from "../../api/auth";
import rendezVousService from "../../api/rendezVousService";
import patientService from "../../api/patiensService";
import prestataireService from "../../api/prestataireService";
import { getTodayLocalDate, mapRendezVousList, sortAppointments } from "../lib/rendezVous";
import type { AppointmentViewModel } from "../lib/rendezVous";

export function HomePage() {
  const [appointments, setAppointments] = useState<AppointmentViewModel[]>([]);
  const [loadingAppointments, setLoadingAppointments] = useState(true);

  const features = [
    {
      icon: Calendar,
      title: "Gestion des Rendez-vous",
      description: "Planifiez et gérez facilement tous vos rendez-vous médicaux en un seul endroit.",
    },
    {
      icon: Users,
      title: "Gestion des Patients",
      description: "Base de données complète de tous vos patients avec historique médical.",
    },
    {
      icon: Clock,
      title: "Disponibilités",
      description: "Configurez les horaires de disponibilité de vos médecins en temps réel.",
    },
    {
      icon: Shield,
      title: "Sécurité des Données",
      description: "Vos données médicales sont protégées et sécurisées selon les normes RGPD.",
    },
    {
      icon: BarChart3,
      title: "Tableaux de Bord",
      description: "Visualisez les statistiques et les métriques importantes de votre clinique.",
    },
    {
      icon: CheckCircle,
      title: "Interface Intuitive",
      description: "Interface moderne et facile à utiliser pour tous les professionnels de santé.",
    },
  ];

  const benefits = [
    "Réduction du temps administratif",
    "Moins d'oublis de rendez-vous",
    "Meilleure organisation des plannings",
    "Communication simplifiée",
    "Accès rapide aux informations patients",
    "Statistiques en temps réel",
  ];

  useEffect(() => {
    const loadAppointments = async () => {
      const token = localStorage.getItem("access_token");
      if (!token) {
        setLoadingAppointments(false);
        return;
      }

      setLoadingAppointments(true);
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

        setAppointments(sortAppointments(mappedAppointments));
      } catch (error) {
        console.error("Erreur chargement rendez-vous home page", error);
        setAppointments([]);
      } finally {
        setLoadingAppointments(false);
      }
    };

    loadAppointments();
  }, []);

  const todayAppointments = useMemo(() => {
    const today = getTodayLocalDate();
    return appointments.filter(
      (appointment) => appointment.date === today && appointment.status !== "annule",
    );
  }, [appointments]);

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b border-gray-200 bg-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-semibold text-gray-900">MediCare</span>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/login">
                <Button variant="ghost" className="rounded-lg">
                  Se connecter
                </Button>
              </Link>
              <Link to="/register">
                <Button className="bg-blue-600 hover:bg-blue-700 rounded-lg">
                  Créer un compte
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-50 to-white py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 leading-tight">
                  Gérez vos rendez-vous médicaux en toute simplicité
                </h1>
                <p className="text-xl text-gray-600">
                  La plateforme complète pour la gestion des rendez-vous, patients et médecins de
                  votre clinique médicale.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/register">
                  <Button size="lg" className="bg-blue-600 hover:bg-blue-700 rounded-lg w-full sm:w-auto">
                    Commencer gratuitement
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
                <Link to="/login">
                  <Button size="lg" variant="outline" className="rounded-lg w-full sm:w-auto">
                    Démo en direct
                  </Button>
                </Link>
              </div>
              <div className="flex items-center gap-8 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span>Gratuit pour commencer</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span>Aucune carte requise</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-200">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 pb-4 border-b">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <Calendar className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Rendez-vous du jour</h3>
                      <p className="text-sm text-gray-500">
                        {new Date().toLocaleDateString("fr-FR", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                  {loadingAppointments ? (
                    <div className="space-y-3">
                      {[0, 1, 2].map((item) => (
                        <div key={item} className="rounded-lg bg-gray-50 p-4">
                          <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />
                          <div className="mt-2 h-3 w-24 animate-pulse rounded bg-gray-200" />
                        </div>
                      ))}
                    </div>
                  ) : todayAppointments.length === 0 ? (
                    <div className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
                      Aucun rendez-vous prévu aujourd'hui.
                    </div>
                  ) : (
                    todayAppointments.slice(0, 3).map((appointment) => (
                      <div
                        key={appointment.id}
                        className="flex items-center justify-between rounded-lg bg-gray-50 p-4"
                      >
                        <div>
                          <p className="font-medium text-gray-900">{appointment.patientName}</p>
                          <p className="text-sm text-gray-500">{appointment.providerName}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-blue-600">{appointment.time}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900">
              Tout ce dont vous avez besoin
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Une solution complète pour gérer efficacement votre clinique médicale
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <Card key={idx} className="border-gray-200 hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900">
                Pourquoi choisir MediCare ?
              </h2>
              <p className="text-lg text-gray-600">
                Notre plateforme a été conçue spécifiquement pour répondre aux besoins des
                professionnels de santé et améliorer l'expérience patient.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {benefits.map((benefit, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-200">
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-600">Rendez-vous aujourd'hui</p>
                    <p className="text-3xl font-bold text-gray-900">24</p>
                  </div>
                  <Calendar className="w-12 h-12 text-blue-600" />
                </div>
                <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-600">Total Patients</p>
                    <p className="text-3xl font-bold text-gray-900">1,247</p>
                  </div>
                  <Users className="w-12 h-12 text-green-600" />
                </div>
                <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-600">Médecins actifs</p>
                    <p className="text-3xl font-bold text-gray-900">12</p>
                  </div>
                  <Activity className="w-12 h-12 text-purple-600" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <h2 className="text-3xl lg:text-4xl font-bold text-white">
            Prêt à transformer votre clinique ?
          </h2>
          <p className="text-xl text-blue-100">
            Rejoignez des centaines de professionnels de santé qui font confiance à MediCare
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button
                size="lg"
                className="bg-white text-blue-600 hover:bg-gray-100 rounded-lg w-full sm:w-auto"
              >
                Créer un compte gratuit
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link to="/login">
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-blue-700 rounded-lg w-full sm:w-auto"
              >
                Se connecter
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Activity className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-semibold text-white">MediCare</span>
              </div>
              <p className="text-sm">
                La plateforme de gestion médicale nouvelle génération.
              </p>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-4">Produit</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">Fonctionnalités</a></li>
                <li><a href="#" className="hover:text-white">Tarifs</a></li>
                <li><a href="#" className="hover:text-white">Documentation</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-4">Entreprise</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">À propos</a></li>
                <li><a href="#" className="hover:text-white">Blog</a></li>
                <li><a href="#" className="hover:text-white">Contact</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-4">Légal</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">Confidentialité</a></li>
                <li><a href="#" className="hover:text-white">Conditions</a></li>
                <li><a href="#" className="hover:text-white">RGPD</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-sm">
            <p>&copy; 2026 MediCare. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
