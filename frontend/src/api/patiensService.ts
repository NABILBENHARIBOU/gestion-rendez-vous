import api from "./axios";

// Service pour les rendez-vous (prestataire)
export const rendezVousService = {
  // Pour un prestataire : liste de ses patients
  getMesPatients: async () => {
    const response = await api.get('/rendez-vous/mes-patients/');
    return response.data;
  },
};

// Service pour les patients
export const patientService = {

  getAll: async () => {
    const response = await api.get('/patients/');
    const data = response.data;
    return Array.isArray(data) ? data : (data.results ?? []);
  },

  getById: async (id: number) => {
    const response = await api.get(`/patients/${id}/`);
    return response.data;
  },

  deleteById: async (id: number) => {
    await api.delete(`/patients/${id}/`);
  },

  create: async (data: unknown) => {
    const response = await api.post('/patients/', data);
    return response.data;
  },

  getMyProfile: async () => {
    const response = await api.get('/patients/mon-profil/');
    return response.data;
  },

  updateMyProfile: async (
    id: number,
    formData: {
      prenom: string;
      nom: string;
      telephone: string;
      email: string;
    }
  ) => {
    const response = await api.patch(`/patients/${id}/`, formData);
    return response.data;
  },

  getMyAppointments: async () => {
    const response = await api.get('/patients/mes-rendez-vous/');
    return response.data;
  },
};

export default patientService;