import { Injectable, inject, signal } from '@angular/core';
import { Auth } from './auth';
import { DayRecord } from './models';
@Injectable({ providedIn: 'root' })
export class Store {
  private readonly auth = inject(Auth);
  readonly days = signal<DayRecord[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');
  private loadSequence = 0;
  async load(year: number) {
    const sequence = ++this.loadSequence;
    this.loading.set(true);
    this.error.set('');
    try {
      const r = await fetch('/api/days/' + year);
      if (!r.ok) throw Error();
      const days: DayRecord[] = await r.json();
      if (sequence === this.loadSequence) this.days.set(days);
    } catch {
      if (sequence !== this.loadSequence) return;
      this.days.set([]);
      this.error.set(
        'Your data could not be loaded. Check your connection and sign-in, then retry.',
      );
    } finally {
      if (sequence === this.loadSequence) this.loading.set(false);
    }
  }
  async save(day: DayRecord) {
    const r = await this.auth.request('/api/days/' + day.date,
      { ...day, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone }, 'PUT');
    if (!r.ok)
      throw Error(
        r.status === 401 ? 'Your session expired. Keep this draft open and sign in in another tab, then retry.' : r.status === 409
          ? 'This day changed elsewhere. Copy your draft somewhere safe before reloading to compare the saved entry.'
          : 'Could not save. Your draft is still here; please retry.',
      );
    const saved: DayRecord = await r.json();
    this.days.update((days) => [...days.filter((d) => d.date !== day.date), saved]);
    return saved;
  }
}
