import api from "./axios";
import type { RendezVous, StatutRDV } from "../types";

export interface RendezVousFilters {
  patient?: number;
  prestataire?: number;
  date_rdv?: string;        
  status?: StatutRDV;       
  ordering?: string;        
}

export const rendezVousService = {
  getAll: async (filters?: RendezVousFilters): Promise<RendezVous[]> => {
    // On nettoie les valeurs undefined pour ne pas envoyer de params vides
    const cleanFilters = filters
      ? Object.fromEntries(Object.entries(filters).filter(([_, v]) => v !== undefined))
      : {};
    const response = await api.get('/rendez-vous/', { params: cleanFilters });
    const data = response.data;
    return Array.isArray(data) ? data : (data.results ?? []);
  },

  getById: async (id: number): Promise<RendezVous> => {
    const response = await api.get(`/rendez-vous/${id}/`);
    return response.data;
  },

  create: async (data: {
    patient: number;
    prestataire: number;
    date_rdv: string;
    heure_rdv: string;
    motif: string;
  }): Promise<RendezVous> => {
    const response = await api.post('/rendez-vous/', data);
    return response.data;
  },

  update: async (id: number, data: Partial<{
    patient: number;
    prestataire: number;
    date_rdv: string;
    heure_rdv: string;
    motif: string;
  }>): Promise<RendezVous> => {
    const response = await api.patch(`/rendez-vous/${id}/`, data);
    return response.data;
  },

  deleteById: async (id: number): Promise<void> => {
    await api.delete(`/rendez-vous/${id}/`);
  },

  updateStatus: async (id: number, status: "confirme" | "annule"): Promise<RendezVous> => {
    const response = await api.patch(`/rendez-vous/${id}/changer-statut/`, { status });
    return response.data;
  },
};

export default rendezVousService;