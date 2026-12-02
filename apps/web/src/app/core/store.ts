import { Injectable, signal } from '@angular/core';
import { DayRecord } from './models';
@Injectable({ providedIn: 'root' })
export class Store {
  readonly days = signal<DayRecord[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');
  async load(year: number) {
    this.loading.set(true);
    this.error.set('');
    try {
      const r = await fetch('/api/days/' + year);
      if (!r.ok) throw Error();
      this.days.set(await r.json());
    } catch {
      this.days.set([]);
      this.error.set(
        'Your data could not be loaded. Check that the local API is running, then retry.',
      );
    } finally {
      this.loading.set(false);
    }
  }
  async save(day: DayRecord) {
    const r = await fetch('/api/days/' + day.date, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'X-Momentum-Client': 'web' },
      body: JSON.stringify({ ...day, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone }),
    });
    if (!r.ok)
      throw Error(
        r.status === 409
          ? 'This day changed elsewhere. Keep your draft and reload the page to resolve the conflict.'
          : 'Could not save. Your draft is still here; please retry.',
      );
    const saved: DayRecord = await r.json();
    this.days.update((days) => [...days.filter((d) => d.date !== day.date), saved]);
    return saved;
  }
}
