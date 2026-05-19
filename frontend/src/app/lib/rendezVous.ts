import type { Patient, Prestataire, RendezVous, StatutRDV } from "../../types";

export interface AppointmentViewModel {
  id: number;
  patientId: number;
  providerId: number;
  date: string;
  time: string;
  reason: string;
  status: StatutRDV;
  patientName: string;
  providerName: string;
  providerSpecialty: string;
}

export function getPatientFullName(patient: Patient) {
  return `${patient.prenom} ${patient.nom}`.trim() || patient.username;
}

export function getProviderFullName(provider: Prestataire) {
  return `${provider.prenom} ${provider.nom}`.trim() || provider.username;
}

export function mapRendezVousToAppointment(
  rendezVous: RendezVous,
  patients: Patient[] = [],
  providers: Prestataire[] = [],
): AppointmentViewModel {
  const patient = patients.find((item) => item.id === rendezVous.patient);
  const provider = providers.find((item) => item.id === rendezVous.prestataire);

  return {
    id: rendezVous.id,
    patientId: rendezVous.patient,
    providerId: rendezVous.prestataire,
    date: rendezVous.date_rdv,
    time: rendezVous.heure_rdv,
    reason: rendezVous.motif,
    status: rendezVous.status,
    patientName:
      rendezVous.patient_nom_complet || (patient ? getPatientFullName(patient) : `Patient #${rendezVous.patient}`),
    providerName:
      rendezVous.prestataire_nom_complet ||
      (provider ? getProviderFullName(provider) : `Prestataire #${rendezVous.prestataire}`),
    providerSpecialty:
      rendezVous.prestataire_specialite || provider?.specialite || "Spécialité non renseignée",
  };
}

export function mapRendezVousList(
  rendezVousList: RendezVous[],
  patients: Patient[] = [],
  providers: Prestataire[] = [],
) {
  return rendezVousList.map((item) => mapRendezVousToAppointment(item, patients, providers));
}

export function sortAppointments(appointments: AppointmentViewModel[]) {
  return [...appointments].sort((left, right) =>
    `${left.date}T${left.time}`.localeCompare(`${right.date}T${right.time}`),
  );
}

export function getTodayLocalDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isToday(date: string) {
  return date === getTodayLocalDate();
}
