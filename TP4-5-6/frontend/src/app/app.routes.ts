import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Dashboard } from './pages/dashboard/dashboard';
import { UserForm } from './pages/user-form/user-form';
import { NotFound } from './pages/not-found/not-found';
import { authGuard } from './guards/auth-guard';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'login', component: Login, title: 'Connexion' },
  { path: 'dashboard', component: Dashboard, title: 'Tableau de bord',
    canActivate: [authGuard] },
  { path: 'users/new', component: UserForm, title: 'Ajouter',
    canActivate: [authGuard] },
  { path: 'users/:id/edit', component: UserForm, title: 'Modifier',
    canActivate: [authGuard] },
  { path: '**', component: NotFound, title: 'Page introuvable' },
];
