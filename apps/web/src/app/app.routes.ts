import { Routes } from '@angular/router';
import type { Workspace } from './workspace/workspace';
export const routes: Routes = [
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
    canDeactivate: [(component: Workspace) => component.canLeave()],
    loadComponent: () => import('./workspace/workspace').then((m) => m.Workspace),
  })),
  { path: '**', redirectTo: 'overview' },
];
