export interface User {
  id: string;
  name: string;
  email: string;
  title: string;
  password?: string; // envoyé seulement à l'ajout / la modification
  createdAt?: string;
  updatedAt?: string;
}

// réponse de POST /api/auth/login (TP6)
export interface LoginResponse {
  token: string;
  user: User;
}
