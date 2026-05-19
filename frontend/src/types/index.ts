export type Role = 'admin' | 'patient' | 'prestataire'

export interface Utilisateur {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  role: Role
  telephone: string
  is_active: boolean
  date_joined: string
}

export interface Patient {
  id: number
  username: string
  nom: string
  prenom: string
  email: string
  telephone: string
  adresse: string
  date_naissance: string
  is_active: boolean
}

export interface Disponibilite {
  id: number
  jour_semaine: string
  heure_debut: string
  heure_fin: string
  actif: boolean
}

export interface Prestataire {
  id: number
  username: string
  nom: string
  prenom: string
  email: string
  telephone: string
  specialite: string
  is_active: boolean
  disponibilites: Disponibilite[]
}

export type StatutRDV = 'en_attente' | 'confirme' | 'annule'

export interface RendezVous {
  id: number
  patient: number
  prestataire: number
  date_rdv: string
  heure_rdv: string
  motif: string
  status: StatutRDV
  created_at: string
  patient_nom_complet: string
  prestataire_nom_complet: string
  prestataire_specialite: string
}

export interface LoginCredentials {
  username: string
  password: string
}

export interface AuthTokens {
  access: string
  refresh: string
}

export interface AuthResponse extends AuthTokens {
  user: Utilisateur
  message: string
}
