import { createBrowserRouter } from "react-router-dom";
import { DashboardLayout } from "./components/DashboardLayout";
import { HomePage } from "./components/HomePage";
import { LoginPage } from "./components/LoginPage";
import { RegisterPage } from "./components/RegisterPage";
import { Dashboard } from "./components/Dashboard";
import { PatientDashboard } from "./components/PatientDashboard";
import { PatientAppointmentsPage } from "./components/PatientAppointmentsPage";
import { DoctorAppointmentsPage } from "./components/DoctorAppointmentsPage";
import { DoctorDashboard } from "./components/DoctorDashboard";
import { PatientsPage } from "./components/PatientsPage";
import { ProvidersPage } from "./components/ProvidersPage";
import { UsersManagementPage } from "./components/UsersManagementPage";
import { AppointmentsPage } from "./components/AppointmentsPage";
import { CreateAppointmentPage } from "./components/CreateAppointmentPage";
import { EditAppointmentPage } from "./components/EditAppointmentPage";
import { ProviderAvailabilityPage } from "./components/ProviderAvailabilityPage";
import { CalendarView } from "./components/CalendarView";
import { ProfilePage } from "./components/ProfilePage";
import { RoleRedirect } from "./components/RoleRedirect";
import { RequireAuth } from "./components/RequireAuth";
import { NotificationsPage } from "./components/NotificationsPage";

export const router = createBrowserRouter([
  { path: "/",        element: <HomePage /> },
  { path: "/login",   element: <LoginPage /> },
  { path: "/register",element: <RegisterPage /> },
  {
    path: "/dashboard",
    element: (
      <RequireAuth>
        <DashboardLayout />
      </RequireAuth>
    ),
    children: [
      { index: true,                         element: <RoleRedirect target="dashboard" /> },
      {
        path: "admin",
        element: (
          <RequireAuth allowedRoles={["admin"]}>
            <Dashboard />
          </RequireAuth>
        ),
      },
      {
        path: "patient",
        element: (
          <RequireAuth allowedRoles={["patient"]}>
            <PatientDashboard />
          </RequireAuth>
        ),
      },
      {
        path: "patient/appointments",
        element: (
          <RequireAuth allowedRoles={["patient"]}>
            <PatientAppointmentsPage />
          </RequireAuth>
        ),
      },
      {
        path: "doctor",
        element: (
          <RequireAuth allowedRoles={["prestataire"]}>
            <DoctorDashboard />
          </RequireAuth>
        ),
      },
      {
        path: "prestataire",
        element: (
          <RequireAuth allowedRoles={["prestataire"]}>
            <DoctorDashboard />
          </RequireAuth>
        ),
      },
      {
        path: "prestataire/appointments",
        element: (
          <RequireAuth allowedRoles={["prestataire"]}>
            <DoctorAppointmentsPage />
          </RequireAuth>
        ),
      },
      { path: "patients",                    element: <RoleRedirect target="patients" /> },

      {
        path: "patients/admin",
        element: (
          <RequireAuth allowedRoles={["admin"]}>
            <PatientsPage role="admin" />
          </RequireAuth>
        ),
      },
      {
        path: "patients/prestataire",
        element: (
          <RequireAuth allowedRoles={["prestataire"]}>
            <PatientsPage role="prestataire" />
          </RequireAuth>
        ),
      },
      {
        path: "users",
        element: (
          <RequireAuth allowedRoles={["admin"]}>
            <UsersManagementPage />
          </RequireAuth>
        ),
      },
      {
        path: "providers",
        element: (
          <RequireAuth allowedRoles={["admin"]}>
            <ProvidersPage />
          </RequireAuth>
        ),
      },
      {
        path: "appointments",
        element: (
          <RequireAuth allowedRoles={["admin"]}>
            <AppointmentsPage />
          </RequireAuth>
        ),
      },
      {
        path: "appointments/new",
        element: (
          <RequireAuth allowedRoles={["admin", "patient"]}>
            <CreateAppointmentPage />
          </RequireAuth>
        ),
      },
      {
        path: "appointments/edit/:id",
        element: (
          <RequireAuth allowedRoles={["admin", "patient"]}>
            <EditAppointmentPage />
          </RequireAuth>
        ),
      },
      {
        path: "availability",
        element: (
          <RequireAuth allowedRoles={["admin", "prestataire", "patient"]}>
            <ProviderAvailabilityPage />
          </RequireAuth>
        ),
      },
      {
        path: "calendar",
        element: (
          <RequireAuth allowedRoles={["admin", "prestataire", "patient"]}>
            <CalendarView />
          </RequireAuth>
        ),
      },
      {
        path: "notifications",
        element: (
          <RequireAuth allowedRoles={["admin", "prestataire", "patient"]}>
            <NotificationsPage />
          </RequireAuth>
        ),
      },
      {
        path: "profile",
        element: (
          <RequireAuth allowedRoles={["admin", "prestataire", "patient"]}>
            <ProfilePage />
          </RequireAuth>
        ),
      },
    ],
  },
]);
