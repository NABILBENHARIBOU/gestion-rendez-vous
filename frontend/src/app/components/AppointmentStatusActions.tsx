import { Loader2 } from "lucide-react";

import { Button } from "./ui/button";

import type { StatutRDV } from "../../types";

interface AppointmentStatusActionsProps {
  disabled?: boolean;
  loading?: boolean;
  onChange: (status: "confirme" | "annule") => void;
  status: StatutRDV;
}

export function AppointmentStatusActions({
  disabled = false,
  loading = false,
  onChange,
  status,
}: AppointmentStatusActionsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={disabled || loading || status === "confirme"}
        className="rounded-lg border-gray-300 text-gray-700 hover:bg-gray-50"
        onClick={() => onChange("confirme")}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirmer"}
      </Button>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={disabled || loading || status === "annule"}
        className="rounded-lg border-red-300 text-red-700 hover:bg-red-50"
        onClick={() => onChange("annule")}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Annuler"}
      </Button>
    </div>
  );
}
