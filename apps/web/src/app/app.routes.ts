import { authenticated, signedOutOnly } from './core/auth';
import { Routes } from '@angular/router';
import type { Workspace } from './workspace/workspace';
export const routes: Routes = [
  { path:'login', canActivate:[signedOutOnly], loadComponent:()=>import('./auth/login').then(m=>m.Login) },
  { path:'signup', canActivate:[signedOutOnly], loadComponent:()=>import('./auth/signup').then(m=>m.Signup) },
  { path:'recover', loadComponent:()=>import('./auth/recovery').then(m=>m.Recovery) },
  { path:'reset-password', canActivate:[authenticated], loadComponent:()=>import('./auth/recovery').then(m=>m.Recovery) },
  { path: '', pathMatch: 'full', redirectTo: 'overview' },
  ...[
    'overview',
    'calendar',
    'journal',
    'bit-by-bit',
    'teliorhythm',
    'growth',
    'goals',
    'reports',
    'settings',
  ].map((path) => ({
    path,
    canActivate: [authenticated],
    canDeactivate: [(component: Workspace) => component.canLeave()],
    loadComponent: () => import('./workspace/workspace').then((m) => m.Workspace),
  })),
  { path: '**', redirectTo: 'overview' },
];
