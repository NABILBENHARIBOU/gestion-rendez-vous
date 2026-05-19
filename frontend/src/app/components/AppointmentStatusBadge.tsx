import type { StatutRDV } from "../../types";

interface AppointmentStatusBadgeProps {
  status: StatutRDV;
}

const statusConfig: Record<
  StatutRDV,
  { label: string; className: string }
> = {
  en_attente: {
    label: "En attente",
    className: "bg-yellow-100 text-yellow-800",
  },
  confirme: {
    label: "Confirmé",
    className: "bg-gray-100 text-gray-800",
  },
  annule: {
    label: "Annulé",
    className: "bg-red-100 text-red-800",
  },
};

export function AppointmentStatusBadge({ status }: AppointmentStatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span className={`inline-flex rounded px-2 py-1 text-xs font-semibold ${config.className}`}>
      {config.label}
    </span>
  );
}
