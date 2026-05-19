import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router";
import { Loader2 } from "lucide-react";
import { authApi } from "../../api/auth";

interface RequireAuthProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export function RequireAuth({ children, allowedRoles }: RequireAuthProps) {
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasRole, setHasRole] = useState(true);
  const location = useLocation();

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    authApi
      .getMonProfil()
      .then((profile) => {
        if (!isMounted) return;
        setIsAuthenticated(true);
        if (allowedRoles && allowedRoles.length > 0) {
          setHasRole(allowedRoles.includes(profile.role));
        } else {
          setHasRole(true);
        }
      })
      .catch(() => {
        if (!isMounted) return;
        setIsAuthenticated(false);
        setHasRole(false);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [allowedRoles]);

  if (loading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!hasRole) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
