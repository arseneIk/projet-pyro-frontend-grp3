import { Routes } from '@angular/router';
import { DashboardPage } from './pages/dashboard/dashboard';
import { LoginPage } from './pages/login/login';
import { ResourcePage } from './pages/resources/resource-page';

export const routes: Routes = [
  { path: '', component: DashboardPage, title: 'Vue d’ensemble · Pyrogest' },
  { path: 'shows', component: ResourcePage, data: { resource: 'shows' }, title: 'Spectacles · Pyrogest' },
  { path: 'products', component: ResourcePage, data: { resource: 'products' }, title: 'Catalogue produits · Pyrogest' },
  { path: 'sounds', component: ResourcePage, data: { resource: 'sounds' }, title: 'Bibliothèque sonore · Pyrogest' },
  { path: 'trucks', component: ResourcePage, data: { resource: 'trucks' }, title: 'Camions & logistique · Pyrogest' },
  { path: 'login', component: LoginPage, title: 'Connexion · Pyrogest' },
  { path: '**', redirectTo: '' },
];
