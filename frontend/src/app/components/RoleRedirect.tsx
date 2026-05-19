import { useEffect, useState } from "react";
import { Navigate } from "react-router";
import { Loader2 } from "lucide-react";
import { authApi } from "../../api/auth";

type RedirectTarget = "dashboard" | "patients";

interface RoleRedirectProps {
  target: RedirectTarget;
}

const fallbackRoute = "/login";

const getRouteForRole = (role: string, target: RedirectTarget) => {
  if (target === "dashboard") {
    switch (role) {
      case "patient":
        return "/dashboard/patient";
      case "prestataire":
        return "/dashboard/prestataire";
      case "receptionist":
        return "/dashboard/receptionist";
      case "admin":
      default:
        return "/dashboard/admin";
    }
  }

  switch (role) {
    case "admin":
      return "/dashboard/patients/admin";
    case "prestataire":
      return "/dashboard/patients/prestataire";
    case "patient":
      return "/dashboard/patient";
    case "receptionist":
      return "/dashboard/receptionist";
    default:
      return fallbackRoute;
  }
};

export function RoleRedirect({ target }: RoleRedirectProps) {
  const [destination, setDestination] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      try {
        const profile = await authApi.getMonProfil();
        if (isMounted) {
          setDestination(getRouteForRole(profile.role || "", target));
        }
      } catch {
        if (isMounted) {
          setDestination(fallbackRoute);
        }
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [target]);

  if (!destination) {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return <Navigate to={destination} replace />;
}
