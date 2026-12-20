import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Dashboard } from './pages/dashboard/dashboard';
import { UserForm } from './pages/user-form/user-form';
import { Reports } from './pages/reports/reports';
import { ReportForm } from './pages/report-form/report-form';
import { ReportDetail } from './pages/report-detail/report-detail';
import { NotFound } from './pages/not-found/not-found';
import { authGuard } from './guards/auth-guard';
import { adminGuard } from './guards/admin-guard';

export const routes: Routes = [
  { path: '', redirectTo: 'reports', pathMatch: 'full' },
  { path: 'login', component: Login, title: 'Connexion' },

  // Rapports de vulnérabilités ("new" déclaré AVANT ":id")
  { path: 'reports', component: Reports, title: 'Rapports', canActivate: [authGuard] },
  { path: 'reports/new', component: ReportForm, title: 'Signaler une faille', canActivate: [authGuard] },
  { path: 'reports/:id', component: ReportDetail, title: 'Rapport', canActivate: [authGuard] },
  { path: 'reports/:id/edit', component: ReportForm, title: 'Modifier le rapport', canActivate: [authGuard] },

  // Gestion des membres
  { path: 'dashboard', component: Dashboard, title: 'Membres', canActivate: [authGuard] },
  { path: 'users/new', component: UserForm, title: 'Ajouter', canActivate: [adminGuard] },
  { path: 'users/:id/edit', component: UserForm, title: 'Modifier', canActivate: [authGuard] },

  { path: '**', component: NotFound, title: 'Page introuvable' },
];
