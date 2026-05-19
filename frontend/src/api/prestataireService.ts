import api from "./axios";

export const prestataireService = {

  // ADMIN — liste
  getAll: async () => {
    const response = await api.get('/prestataires/');
    const data = response.data;
    return Array.isArray(data) ? data : (data.results ?? []);
  },

  // ADMIN — détail
  getById: async (id: number) => {
    const response = await api.get(`/prestataires/${id}/`);
    return response.data;
  },

  // ADMIN — désactiver
  deleteById: async (id: number) => {
    const response = await api.delete(`/prestataires/${id}/`);
    return response.data;
  },

  // ADMIN — créer
  create: async (data: any) => {
    const response = await api.post('/prestataires/', data);
    return response.data;
  },

  // ADMIN — modifier
  update: async (id: number, data: any) => {
    const response = await api.patch(`/prestataires/${id}/`, data);
    return response.data;
  },

  // PRESTATAIRE — son propre profil
  getMyProfile: async () => {
    const response = await api.get('/prestataires/mon-profil/');
    return response.data;
  },

  // PRESTATAIRE — modifier son profil
  updateMyProfile: async (data: any) => {
    const response = await api.patch('/prestataires/mon-profil/modifier/', data);
    return response.data;
  },

  // PRESTATAIRE — ses disponibilités
  getMyDisponibilites: async () => {
    const response = await api.get('/prestataires/mes-disponibilites/');
    return response.data;
  },

  // PRESTATAIRE — ajouter une disponibilité
  addDisponibilite: async (data: any) => {
    const response = await api.post('/prestataires/mes-disponibilites/', data);
    return response.data;
  },

  // PRESTATAIRE — supprimer une disponibilité
  deleteDisponibilite: async (dispoId: number) => {
    const response = await api.delete(`/prestataires/mes-disponibilites/${dispoId}/`);
    return response.data;
  },


  // PRESTATAIRE — ses rendez-vous
  getMyRendezVous: async () => {
    const response = await api.get('/prestataires/mes-rendez-vous/');
    return response.data;
  },

  // PRESTATAIRE — ses patients (nouvel endpoint)
  getMyPatients: async () => {
    const response = await api.get('/rendez-vous/mes-patients/');
    return response.data;
  },

};

export default prestataireService;