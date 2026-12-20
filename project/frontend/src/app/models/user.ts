export type Role = 'admin' | 'member';

export const TEAMS = ['Direction', 'Développement', 'Pentest', 'SOC', 'Réponse aux incidents'] as const;

export interface User {
  id: string;
  name: string;
  email: string;
  title: string;
  team: string;
  role: Role;
  password?: string; // envoyé seulement à l'ajout / la modification
  createdAt?: string;
  updatedAt?: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}
