import { Auth } from './core/auth';
import { Component, signal, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { channelWorkspaces } from '../../../../shared/channels';
import {
  LucideAngularModule,
  PanelLeft,
  LayoutDashboard,
  CalendarDays,
  Youtube,
  BriefcaseBusiness,
  Target,
  BookOpen,
  ChartNoAxesCombined,
  Settings,
  Moon,
  Sun,
  Menu,
} from 'lucide-angular';
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideAngularModule],
  templateUrl: './app.html',
})
export class App {
  auth=inject(Auth);
  mobileOpen = signal(false);
  collapsed = signal(false);
  dark = signal(localStorage.getItem('momentum-theme') === 'dark');
  icons = { PanelLeft, Moon, Sun, Menu };
  nav = [
    { path: 'overview', label: 'Overview', icon: LayoutDashboard },
    { path: 'calendar', label: 'Calendar', icon: CalendarDays },
    ...channelWorkspaces.map(channel => ({ path: channel.path, label: channel.label, icon: Youtube })),
    { path: 'growth', label: 'Professional Growth', icon: BriefcaseBusiness },
    { path: 'goals', label: 'Goals', icon: Target },
    { path: 'journal', label: 'Journal', icon: BookOpen },
    { path: 'reports', label: 'Reports', icon: ChartNoAxesCombined },
    { path: 'settings', label: 'Settings', icon: Settings },
  ];
  mobileNav = ['overview', 'calendar', 'journal', 'goals'].flatMap(path => this.nav.filter(item => item.path === path));
  toggleMenu() {
    this.mobileOpen.update((v) => !v);
    if (this.mobileOpen())
      setTimeout(() => {
        const menu = document.getElementById('mobile-menu');
        menu?.scrollIntoView({ block: 'start' });
        menu?.querySelector('button')?.focus();
      });
  }
  constructor() {
    if (!localStorage.getItem('momentum-theme'))
      this.dark.set(matchMedia('(prefers-color-scheme: dark)').matches);
    this.applyTheme();
  }
  toggleTheme() {
    this.dark.update((v) => !v);
    localStorage.setItem('momentum-theme', this.dark() ? 'dark' : 'light');
    this.applyTheme();
  }
  applyTheme() {
    document.documentElement.dataset['theme'] = this.dark() ? 'dark' : 'light';
  }
}
