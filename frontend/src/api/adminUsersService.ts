import api from "./axios";
import type { Role, Utilisateur } from "../types";

export const adminUsersService = {
  getAll: async (): Promise<Utilisateur[]> => {
    const response = await api.get("/admin/utilisateurs/");
    const data = response.data;
    return Array.isArray(data) ? data : (data.results ?? []);
  },

  toggleActive: async (id: number) => {
    const response = await api.patch(`/admin/utilisateurs/${id}/toggle-actif/`);
    return response.data as { message: string; is_active: boolean };
  },

  changeRole: async (id: number, role: Role) => {
    const response = await api.patch(`/admin/utilisateurs/${id}/changer-role/`, { role });
    return response.data as { message: string };
  },
};

export default adminUsersService;
