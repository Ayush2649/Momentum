import { Component, computed, inject, signal, HostListener } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { Store } from '../core/store';
import { DayRecord, yearDates, localDate, hasEntry } from '../core/models';
@Component({
  selector: 'app-workspace',
  imports: [FormsModule, RouterLink, DatePipe],
  templateUrl: './workspace.html',
})
export class Workspace {
  store = inject(Store);
  route = inject(ActivatedRoute);
  page = this.route.snapshot.url[0]?.path ?? 'overview';
  today = localDate();
  year = signal(new Date().getFullYear());
  dates = computed(() => yearDates(this.year()));
  offset = computed(() => Array((new Date(this.year(), 0, 1).getDay() + 6) % 7).fill(0));
  selected = signal<string | null>(null);
  filter = signal('all');
  draft: DayRecord | null = null;
  dirty = false;
  saving = false;
  status = '';
  prompts = [
    'What did I plan today?',
    'What did I accomplish?',
    'What went well?',
    'What didn’t go well?',
    'Why didn’t it go well?',
    'What did I learn?',
    'What can I improve tomorrow?',
    'What was my biggest win today?',
  ];
  titles: Record<string, string> = {
    overview: 'A little progress, every day.',
    calendar: 'Your year, at a glance.',
    journal: 'Make space to reflect.',
    'bit-by-bit': 'Bit by Bit',
    teliorhythm: 'Teliorhythm',
    growth: 'Professional growth',
    goals: 'Goals & milestones',
    reports: 'A clearer perspective.',
    settings: 'Your workspace, your way.',
  };
  entries = computed(() =>
    this.store
      .days()
      .filter(hasEntry)
      .sort((a, b) => b.date.localeCompare(a.date)),
  );
  elapsed =
    Math.floor(
      (Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) -
        Date.UTC(new Date().getFullYear(), 0, 1)) /
        86400000,
    ) + 1;
  progress = Math.round((this.elapsed / yearDates(new Date().getFullYear()).length) * 100);
  constructor() {
    void this.store.load(this.year());
  }
  record(date: string) {
    return this.store.days().find((d) => d.date === date);
  }
  active(date: string) {
    const d = this.record(date);
    return hasEntry(d) && (this.filter() === 'all' || d?.module === this.filter());
  }
  label(date: string) {
    return (
      date +
      ' · ' +
      (this.active(date) ? '1 journal entry' : 'No recorded activity') +
      (this.record(date)?.rest ? ' · Planned rest' : '') +
      (date > this.today ? ' · Future' : '')
    );
  }
  async changeYear(delta: number) {
    if (!this.canLeave()) return;
    const year = this.year() + delta;
    if (year < 1900 || year > 2200) return;
    this.year.set(year);
    this.selected.set(null);
    this.draft = null;
    await this.store.load(year);
  }
  async open(date: string) {
    if (!date || !this.canLeave()) return;
    const year = Number(date.slice(0, 4));
    if (year < 1900 || year > 2200) return;
    if (year !== this.year()) {
      this.year.set(year);
      await this.store.load(year);
    }
    this.selected.set(date);
    this.draft = structuredClone(
      this.record(date) ?? {
        date,
        rest: false,
        module: 'personal',
        reflection: Array(8).fill(''),
        version: 0,
      },
    );
    this.status = '';
    this.dirty = false;
    setTimeout(() => document.querySelector<HTMLElement>('.drawer button')?.focus());
  }
  canLeave() {
    return !this.saving && (!this.dirty || confirm('Leave without saving this draft?'));
  }
  close() {
    if (this.canLeave()) {
      this.selected.set(null);
      this.draft = null;
      this.dirty = false;
    }
  }
  async save() {
    if (!this.draft || this.saving || this.store.error()) return;
    this.saving = true;
    this.status = 'Saving…';
    try {
      const snapshot = structuredClone(this.draft);
      const saved = await this.store.save(snapshot);
      if (JSON.stringify(this.draft) === JSON.stringify(snapshot)) {
        this.draft = saved;
        this.dirty = false;
      } else {
        this.draft.version = saved.version;
        this.dirty = true;
      }
      this.status = this.dirty ? 'New changes remain unsaved' : 'Saved';
    } catch (e) {
      this.status = (e as Error).message;
    } finally {
      this.saving = false;
    }
  }
  keyboard(event: KeyboardEvent, index: number) {
    const delta: Record<string, number> = {
      ArrowDown: 1,
      ArrowUp: -1,
      ArrowRight: 7,
      ArrowLeft: -7,
    };
    if (delta[event.key]) {
      event.preventDefault();
      document
        .getElementById(
          'day-' +
            this.dates()[Math.max(0, Math.min(this.dates().length - 1, index + delta[event.key]))],
        )
        ?.focus();
    }
  }
  @HostListener('document:keydown', ['$event']) dialogKey(e: KeyboardEvent) {
    if (!this.selected()) return;
    if (e.key === 'Escape') this.close();
    if (e.key === 'Tab') {
      const items = Array.from(
        document.querySelectorAll<HTMLElement>(
          '.drawer button:not(:disabled), .drawer input, .drawer select, .drawer textarea',
        ),
      );
      const first = items[0],
        last = items.at(-1);
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    }
  }
  @HostListener('window:beforeunload', ['$event']) unload(e: BeforeUnloadEvent) {
    if (this.dirty) e.preventDefault();
  }
}
