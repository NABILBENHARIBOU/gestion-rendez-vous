import { Outlet, Link, useLocation, useNavigate } from "react-router";
import {
  Activity,
  LayoutDashboard,
  Users,
  UserCog,
  Calendar,
  Clock,
  LogOut,
  Menu,
  X,
  CalendarDays,
  User,
  Home,
  Bell,
} from "lucide-react";
import { useEffect, useState } from "react";
import { authApi } from "../../api/auth";
import notificationService, { NOTIFICATIONS_UPDATED_EVENT } from "../../api/notificationService";

const adminNavigation = [
  { name: "Tableau de bord", href: "/dashboard", icon: LayoutDashboard },
  { name: "Comptes", href: "/dashboard/users", icon: User },
  { name: "Patients", href: "/dashboard/patients", icon: Users },
  { name: "Médecins", href: "/dashboard/providers", icon: UserCog },
  { name: "Rendez-vous", href: "/dashboard/appointments", icon: Calendar },
  { name: "Calendrier", href: "/dashboard/calendar", icon: CalendarDays },
  { name: "Disponibilités", href: "/dashboard/availability", icon: Clock },
  { name: "Notifications", href: "/dashboard/notifications", icon: Bell },
];

const patientNavigation = [
  { name: "Accueil", href: "/dashboard/patient", icon: Home },
  { name: "Mes Rendez-vous", href: "/dashboard/patient/appointments", icon: Calendar },
  { name: "Calendrier", href: "/dashboard/calendar", icon: CalendarDays },
  { name: "Notifications", href: "/dashboard/notifications", icon: Bell },
  { name: "Mon Profil", href: "/dashboard/profile", icon: User },
];

const prestataireNavigation = [
  { name: "Accueil", href: "/dashboard/prestataire", icon: Home },
  { name: "Planning", href: "/dashboard/calendar", icon: CalendarDays },
  { name: "Mes Patients", href: "/dashboard/patients", icon: Users },
  { name: "Rendez-vous", href: "/dashboard/prestataire/appointments", icon: Calendar },
  { name: "Disponibilités", href: "/dashboard/availability", icon: Clock },
  { name: "Notifications", href: "/dashboard/notifications", icon: Bell },
  { name: "Mon Profil", href: "/dashboard/profile", icon: User },
];

const receptionistNavigation = [
  { name: "Accueil", href: "/dashboard/receptionist", icon: Home },
  { name: "Rendez-vous", href: "/dashboard/appointments", icon: Calendar },
  { name: "Patients", href: "/dashboard/patients", icon: Users },
  { name: "Médecins", href: "/dashboard/providers", icon: UserCog },
  { name: "Calendrier", href: "/dashboard/calendar", icon: CalendarDays },
  { name: "Disponibilités", href: "/dashboard/availability", icon: Clock },
  { name: "Notifications", href: "/dashboard/notifications", icon: Bell },
];

const getNavigationForRole = (role: string) => {
  switch (role) {
    case "patient": return patientNavigation;
    case "prestataire": return prestataireNavigation;
    case "receptionist": return receptionistNavigation;
    case "admin":
    default: return adminNavigation;
  }
};

const getRoleLabel = (role: string) => {
  switch (role) {
    case "patient": return "Patient";
    case "prestataire": return "Médecin";
    case "receptionist": return "Réceptionniste";
    case "admin": return "Administrateur";
    default: return role;
  }
};

export function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userInfo, setUserInfo] = useState({
    name: '',
    initials: '...',
    role: '',
    roleKey: '', // ✅ rôle brut du backend
  });
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  useEffect(() => {
    const fetchProfil = async () => {
      try {
        const data = await authApi.getMonProfil();
        const fullName = `${data.first_name} ${data.last_name}`.trim() || data.username
        const initials = fullName
          .split(' ')
          .map((n: string) => n[0])
          .join('')
          .toUpperCase()
          .slice(0, 2)
        setUserInfo({
          name: fullName,
          initials: initials,
          role: getRoleLabel(data.role || ''),
          roleKey: data.role || '', // ✅ "admin", "patient", "prestataire"
        })
      } catch {
        console.error('Erreur chargement profil')
      }

      try {
        const summary = await notificationService.getSummary();
        setUnreadNotifications(summary.non_lues || 0);
      } catch {
        console.error('Erreur chargement notifications')
      }
    }
    fetchProfil()

    const handleNotificationsUpdated = (event: Event) => {
      const customEvent = event as CustomEvent<{ nonLues?: number }>;
      setUnreadNotifications(customEvent.detail?.nonLues || 0);
    };

    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, handleNotificationsUpdated);

    return () => {
      window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, handleNotificationsUpdated);
    };
  }, [])

  const handleLogout = async () => {
    await authApi.logout()
    navigate('/login')
  }

  // ✅ Navigation et sidebar basées sur le rôle réel
  const navigation = getNavigationForRole(userInfo.roleKey);
  const showSidebar = true

  

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar desktop - Admin uniquement */}
      {showSidebar && (
        <div className="hidden md:fixed md:inset-y-0 md:flex md:w-64 md:flex-col">
          <div className="flex min-h-0 flex-1 flex-col bg-white border-r border-gray-200">
            <div className="flex h-16 items-center gap-3 px-6 border-b border-gray-200">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <span className="font-semibold text-gray-900">MediCare</span>
            </div>

            <nav className="flex-1 space-y-1 px-3 py-4">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-blue-50 text-blue-700"
                        : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-gray-200 p-3">
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
          <div className="fixed inset-y-0 left-0 flex w-64 flex-col bg-white">
            <div className="flex h-16 items-center justify-between px-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Activity className="w-6 h-6 text-white" />
                </div>
                <span className="font-semibold text-gray-900">MediCare</span>
              </div>
              <button onClick={() => setSidebarOpen(false)}>
                <X className="w-6 h-6 text-gray-500" />
              </button>
            </div>

            <nav className="flex-1 space-y-1 px-3 py-4">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-blue-50 text-blue-700"
                        : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-gray-200 p-3">
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main content */}
      <div className={`${showSidebar ? 'md:pl-64' : ''} flex flex-col min-h-screen`}>
        <div className="sticky top-0 z-10 flex h-16 bg-white border-b border-gray-200 items-center gap-4 px-4 md:px-8">
          <button
            onClick={() => setSidebarOpen(true)}
            className="md:hidden text-gray-500 hover:text-gray-700"
          >
            <Menu className="w-6 h-6" />
          </button>

          {/* Logo pour les non-admin */}
          {!showSidebar && (
            <div className="hidden md:flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <span className="font-semibold text-gray-900">MediCare</span>
            </div>
          )}

          {/* Navigation topbar pour les non-admin */}
          {!showSidebar && (
            <nav className="hidden md:flex items-center gap-2 ml-8">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-blue-50 text-blue-700"
                        : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          )}

          <div className="flex-1" />

          {/* ✅ Bouton profil avec infos réelles */}
          <div className="flex items-center gap-3">
            <Link to="/dashboard/notifications">
              <div className="relative rounded-lg p-2 text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-900">
                <Bell className="h-5 w-5" />
                {unreadNotifications > 0 && (
                  <span className="absolute -right-1 -top-1 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
                    {unreadNotifications > 99 ? "99+" : unreadNotifications}
                  </span>
                )}
              </div>
            </Link>
            <Link to="/dashboard/profile">
              <div className="flex items-center gap-3 hover:bg-gray-50 p-2 rounded-lg transition-colors cursor-pointer">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-medium text-gray-900">{userInfo.name || '...'}</p>
                  <p className="text-xs text-gray-500">{userInfo.role || '...'}</p>
                </div>
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-blue-700">{userInfo.initials}</span>
                </div>
              </div>
            </Link>
          </div>
        </div>

        <main className="flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
