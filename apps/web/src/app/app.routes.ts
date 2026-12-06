import { authenticated, signedOutOnly } from './core/auth';
import { Routes } from '@angular/router';
import type { Workspace } from './workspace/workspace';
import { channelWorkspaces } from '../../../../shared/channels';
export const routes: Routes = [
  { path:'login', canActivate:[signedOutOnly], loadComponent:()=>import('./auth/login').then(m=>m.Login) },
  { path:'signup', canActivate:[signedOutOnly], loadComponent:()=>import('./auth/signup').then(m=>m.Signup) },
  { path:'recover', loadComponent:()=>import('./auth/recovery').then(m=>m.Recovery) },
  { path:'reset-password', canActivate:[authenticated], loadComponent:()=>import('./auth/recovery').then(m=>m.Recovery) },
  { path: '', pathMatch: 'full', redirectTo: 'overview' },
  { path: 'teliorhythm', pathMatch: 'full', redirectTo: 'teleorithm' },
  ...[
    'overview',
    'calendar',
    'journal',
    ...channelWorkspaces.map(channel => channel.path),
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
