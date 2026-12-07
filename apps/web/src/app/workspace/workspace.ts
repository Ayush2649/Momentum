import { Account } from '../auth/account';
import { AutoGrow } from './auto-grow';
import { TrendChart } from '../insights/trend-chart';
import { YoutubePanel } from '../insights/youtube-panel';
import { activitySummary } from '../insights/activity';
import { ChangeDetectorRef, Component, computed, inject, signal, HostListener, OnDestroy } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { Store } from '../core/store';
import { DayRecord, yearDates, localDate, hasEntry, matchesArea, countMatchingEntries } from '../core/models';
import { channelWorkspaces, reflectionAreas, reflectionAreaLabel } from '../../../../../shared/channels';
@Component({
  selector: 'app-workspace',
  imports: [FormsModule, RouterLink, DatePipe, Account, AutoGrow, TrendChart, YoutubePanel],
  templateUrl: './workspace.html',
})
export class Workspace implements OnDestroy {
  private readonly changeDetector = inject(ChangeDetectorRef);
  store = inject(Store);
  route = inject(ActivatedRoute);
  page = this.route.snapshot.url[0]?.path ?? 'overview';
  channel = channelWorkspaces.find(channel => channel.path === this.page);
  reflectionAreas = reflectionAreas;
  areaLabel = reflectionAreaLabel;
  workspaceCards = [
    ...channelWorkspaces.map(channel => ({ ...channel, eyebrow: 'CREATIVE WORK' })),
    { path: 'growth', label: 'Professional Growth', eyebrow: 'DEVELOPMENT' },
  ];
  today = localDate();
  year = signal(new Date().getFullYear());
  annualOpen = signal(matchMedia('(min-width: 1200px) and (pointer: fine)').matches);
  @HostListener('window:resize') resizeCalendar() {
    this.annualOpen.set(matchMedia('(min-width: 1200px) and (pointer: fine)').matches);
  }
  month = signal(new Date().getMonth());
  activity = computed(() => activitySummary(this.store.days(),this.year(),this.today));
  monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  monthDates = computed(() =>
    this.dates().filter((d) => Number(d.slice(5, 7)) === this.month() + 1),
  );
  monthOffset = computed(() =>
    Array((new Date(this.year(), this.month(), 1).getDay() + 6) % 7).fill(0),
  );
  private returnFocus: HTMLElement | null = null;
  editorHeight = signal(window.visualViewport?.height ?? window.innerHeight);
  editorTop = signal(window.visualViewport?.offsetTop ?? 0);
  private viewportFrame = 0;
  private pageScroll = 0;
  private lockStyles: Pick<CSSStyleDeclaration, 'position' | 'top' | 'width'> | null = null;
  private readonly updateEditorViewport = () => {
    this.editorHeight.set(window.visualViewport?.height ?? window.innerHeight);
    this.editorTop.set(window.visualViewport?.offsetTop ?? 0);
    cancelAnimationFrame(this.viewportFrame);
    this.viewportFrame = requestAnimationFrame(() => {
      const field = document.activeElement;
      if (field instanceof HTMLTextAreaElement && field.closest('.journal-editor')) {
        field.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
      }
    });
  };
  editorFocus() { this.updateEditorViewport(); }
  private unlockPage() {
    if (!this.lockStyles) return;
    Object.assign(document.body.style, this.lockStyles);
    this.lockStyles = null;
    document.body.classList.remove('day-open');
    window.scrollTo(0, this.pageScroll);
  }
  ngOnDestroy() {
    window.visualViewport?.removeEventListener('resize', this.updateEditorViewport);
    window.visualViewport?.removeEventListener('scroll', this.updateEditorViewport);
    window.removeEventListener('resize', this.updateEditorViewport);
    window.removeEventListener('pageshow', this.updateEditorViewport);
    document.removeEventListener('visibilitychange', this.updateEditorViewport);
    cancelAnimationFrame(this.viewportFrame);
    this.unlockPage();
  }
  dates = computed(() => yearDates(this.year()));
  offset = computed(() => Array((new Date(this.year(), 0, 1).getDay() + 6) % 7).fill(0));
  selected = signal<string | null>(null);
  filter = signal('all');
  draft: DayRecord | null = null;
  dirty = false;
  saving = false;
  status = '';
  expandedPrompt = signal<number | null>(null);
  detailsOpen = signal(false);
  markChanged() {
    this.dirty = true;
    if (!this.saving) this.status = '';
  }
  togglePrompt(index: number) {
    this.expandedPrompt.update(current => current === index ? null : index);
  }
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
    ...Object.fromEntries(channelWorkspaces.map(channel => [channel.path, channel.label])),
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
  filteredEntriesCount = computed(() => countMatchingEntries(this.entries(), this.filter()));
  elapsed =
    Math.floor(
      (Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) -
        Date.UTC(new Date().getFullYear(), 0, 1)) /
        86400000,
    ) + 1;
  progress = Math.round((this.elapsed / yearDates(new Date().getFullYear()).length) * 100);
  constructor() {
    window.visualViewport?.addEventListener('resize', this.updateEditorViewport);
    window.visualViewport?.addEventListener('scroll', this.updateEditorViewport);
    window.addEventListener('resize', this.updateEditorViewport);
    window.addEventListener('pageshow', this.updateEditorViewport);
    document.addEventListener('visibilitychange', this.updateEditorViewport);
    void this.store.load(this.year());
  }
  record(date: string) {
    return this.store.days().find((d) => d.date === date);
  }
  active(date: string) {
    return matchesArea(this.record(date), this.filter());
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
    this.returnFocus = document.activeElement as HTMLElement;
    if (!this.lockStyles) {
      this.pageScroll = window.scrollY;
      const { position, top, width } = document.body.style;
      this.lockStyles = { position, top, width };
      Object.assign(document.body.style, { position: 'fixed', top: `-${this.pageScroll}px`, width: '100%' });
    }
    document.body.classList.add('day-open');
    this.updateEditorViewport();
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
    this.expandedPrompt.set(null);
    this.detailsOpen.set(false);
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
      this.unlockPage();
      setTimeout(() => this.returnFocus?.focus({ preventScroll: true }));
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
      this.changeDetector.markForCheck();
    }
  }
  monthKeyboard(event: KeyboardEvent, index: number) {
    const delta: Record<string, number> = {
      ArrowDown: 7,
      ArrowUp: -7,
      ArrowRight: 1,
      ArrowLeft: -1,
    };
    if (delta[event.key]) {
      event.preventDefault();
      const date =
        this.monthDates()[
          Math.max(0, Math.min(this.monthDates().length - 1, index + delta[event.key]))
        ];
      document.getElementById('month-' + date)?.focus();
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
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      if (this.dirty) void this.save();
    }
    if (e.key === 'Escape') this.close();
    if (e.key === 'Tab') {
      const items = Array.from(
        document.querySelectorAll<HTMLElement>(
          '.drawer button:not(:disabled), .drawer input:not(:disabled), .drawer select:not(:disabled), .drawer textarea:not(:disabled)',
        ),
      ).filter(element => element.getClientRects().length > 0);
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
