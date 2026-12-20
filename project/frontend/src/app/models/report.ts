export type Severity = 'low' | 'medium' | 'high' | 'critical';
export type Status = 'open' | 'in_progress' | 'fixed' | 'rejected';

export const SEVERITIES: Severity[] = ['critical', 'high', 'medium', 'low'];
export const STATUSES: Status[] = ['open', 'in_progress', 'fixed', 'rejected'];
export const CATEGORIES = ['Web', 'Réseau', 'Système', 'Mobile', 'Autre'] as const;

// Libellés et couleurs Bootstrap pour l'affichage
export const SEVERITY_LABELS: Record<Severity, string> = {
  critical: 'Critique', high: 'Haute', medium: 'Moyenne', low: 'Faible',
};
export const SEVERITY_BADGES: Record<Severity, string> = {
  critical: 'text-bg-danger', high: 'text-bg-warning', medium: 'text-bg-info', low: 'text-bg-secondary',
};
export const STATUS_LABELS: Record<Status, string> = {
  open: 'Ouvert', in_progress: 'En cours', fixed: 'Corrigé', rejected: 'Rejeté',
};
export const STATUS_BADGES: Record<Status, string> = {
  open: 'text-bg-primary', in_progress: 'text-bg-warning', fixed: 'text-bg-success', rejected: 'text-bg-dark',
};

export interface UserRef {
  id: string;
  name: string;
  email?: string;
  team?: string;
  role?: string;
}

export interface Comment {
  id: string;
  author: UserRef;
  text: string;
  createdAt: string;
}

export interface Report {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  category: string;
  target: string;
  status: Status;
  reporter: UserRef;
  assignee: UserRef | null;
  comments?: Comment[];
  createdAt: string;
  updatedAt: string;
}

// Corps envoyé à l'API pour créer / modifier
export interface ReportInput {
  title?: string;
  description?: string;
  severity?: Severity;
  category?: string;
  target?: string;
  status?: Status;           // admin uniquement
  assignee?: string | null;  // admin uniquement
}

export interface ReportStats {
  total: number;
  byStatus: Record<Status, number>;
  bySeverity: Record<Severity, number>;
}
