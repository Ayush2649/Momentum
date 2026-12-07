import { Component, computed, inject, input, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { Auth } from '../core/auth';
import { TrendChart } from './trend-chart';
import { channelWorkspaces, type ChannelId } from '../../../../../shared/channels';

interface Connection { slot:string;channel_id:string;title:string;connected_at:string }
interface Report { title:string;fetchedAt:string;range:{start:string;end:string};totals:{views:string|null;subscribers:string|null;uploads:string|null};
  rows:{day:string;views:number;estimatedMinutesWatched:number;subscribersGained:number;subscribersLost:number}[] }
@Component({selector:'app-youtube-panel',imports:[DatePipe,DecimalPipe,TrendChart],template:`
  <section class="growth-section" aria-labelledby="youtube-title">
    <div class="section-heading"><div><p class="eyebrow">YOUR CREATIVE WORK</p><h2 id="youtube-title">The bigger picture on YouTube</h2>
      <p class="muted">Understand what is finding its audience.</p></div>
      <button (click)="load()" [disabled]="busy()">{{ busy() ? 'Loading…' : 'Refresh' }}</button></div>
    @if (message()) { <p class="notice" role="status">{{ message() }}</p> }
    @if (!configured() && !busy() && !message()) {
      <div class="integration-setup"><span class="tag">CONNECTION SETUP</span><h3>Your channels, in one place.</h3>
        <p>Read-only Google connection is being set up. Once available, connect each channel to see views, watch time and subscriber movement here.</p>
        <p class="muted">No channel data has been imported. Your Google password stays with Google.</p></div>
    }
    @if (configured()) {
      <div class="channel-tabs" role="group" aria-label="Channel workspace">
        @for (slot of slots; track slot.id) { @if (!workspace() || workspace() === slot.id) {
          <button [attr.aria-pressed]="active() === slot.id" (click)="select(slot.id)">{{ slot.label }}</button>
        } }
      </div>
      @if (connection(); as channel) {
        <div class="channel-heading"><div><span class="tag">CONNECTED · READ ONLY</span><h3>{{ channel.title }}</h3>
          @if (report(); as data) { @if (data.totals.uploads !== null) {
            <p class="muted channel-meta">{{ data.totals.uploads === '1' ? '1 public video' : (data.totals.uploads | number:'1.0-0') + ' public videos' }}</p>
          } }</div>
          <button (click)="disconnect()" [disabled]="busy()">Disconnect</button></div>
        <div class="range-tabs" role="group" aria-label="Analytics period">@for (period of [28,90,365]; track period) {
          <button [attr.aria-pressed]="range() === period" (click)="changeRange(period)" [disabled]="busy()">{{ period }} days</button>
        }</div>
        @if (report(); as data) {
          <div class="metric-grid"><article><span>Views in reported period</span><strong>{{ data.rows.length ? (totals().views | number:'1.0-0') : 'Not reported' }}</strong></article>
            <article><span>Watch hours</span><strong>{{ data.rows.length ? (totals().hours | number:'1.1-1') : 'Not reported' }}</strong></article>
            <article><span>Net subscribers</span><strong>{{ data.rows.length ? (totals().net | number:'1.0-0') : 'Not reported' }}</strong></article>
            <article><span>Public subscribers · rounded</span><strong>{{ data.totals.subscribers === null ? 'Hidden' : (data.totals.subscribers | number:'1.0-0') }}</strong></article></div>
          @if (data.rows.length) {
            <div class="growth-charts"><article class="growth-card"><h3>Views over time</h3><app-trend-chart label="Daily YouTube views" unit="Views" [labels]="labels()" [values]="views()"/></article>
              <article class="growth-card"><h3>Subscriber movement</h3><app-trend-chart label="Daily net subscriber change" unit="Net subscribers" kind="bar" [labels]="labels()" [values]="subscribers()"/></article></div>
          } @else { <p class="integration-setup">YouTube has not returned report rows for this period yet. Try another period or return after processing.</p> }
          <p class="chart-note">Requested {{ data.range.start }}–{{ data.range.end }}. Updated {{ data.fetchedAt | date:'medium' }}. Reports refresh at most once every five minutes on a warm server. YouTube reporting can lag; missing dates are not filled with zero. Totals cover returned rows. Public subscribers are rounded by YouTube.</p>
        }
      } @else if (!busy()) {
        <div class="integration-setup"><h3>Connect {{ activeLabel() }}</h3>
          <p>Choose the Google account and YouTube channel you manage. Momentum requests read-only channel and analytics access.</p>
          <button class="primary" (click)="connect()">Connect with Google</button>
          <p class="muted">You can disconnect at any time. No uploading, deleting or editing videos.</p></div>
      }
    }
  </section>`})
export class YoutubePanel {
  workspace = input('');
  private auth = inject(Auth);
  slots = channelWorkspaces;
  active = signal<ChannelId>('bit-by-bit'); range = signal(28); configured = signal(false);
  activeLabel = computed(() => this.slots.find(slot => slot.id === this.active())?.label ?? 'channel');
  connections = signal<Connection[]>([]); report = signal<Report|null>(null);
  busy = signal(false); message = signal(''); private requestSequence = 0;
  connection = computed(()=>this.connections().find(c=>c.slot===this.active()));
  labels = computed(()=>{
    const report=this.report(); if(!report) return [];
    const days:string[]=[]; const date=new Date(report.range.start+'T12:00:00Z');
    while(date.toISOString().slice(0,10)<=report.range.end) { days.push(date.toISOString().slice(0,10));date.setUTCDate(date.getUTCDate()+1); }
    return days;
  });
  views = computed(()=>this.labels().map(day=>this.report()?.rows.find(row=>row.day===day)?.views ?? null));
  subscribers = computed(()=>this.labels().map(day=>{const row=this.report()?.rows.find(row=>row.day===day);return row?row.subscribersGained-row.subscribersLost:null;}));
  totals = computed(()=> (this.report()?.rows ?? []).reduce((total,row)=>({views:total.views+row.views,
    hours:total.hours+row.estimatedMinutesWatched/60,net:total.net+row.subscribersGained-row.subscribersLost}),{views:0,hours:0,net:0}));
  ngOnInit() { const slot = this.slots.find(slot => slot.id === this.workspace()); if(slot) this.active.set(slot.id); void this.load(); }
  async select(slot:ChannelId) { if(this.busy()) return; this.active.set(slot); await this.load(); }
  async changeRange(days:number) { this.range.set(days); await this.load(); }
  async load() {
    const sequence = ++this.requestSequence;
    this.busy.set(true); this.message.set(''); this.report.set(null);
    try {
      const response = await fetch('/api/youtube');
      if(!response.ok) throw Error('Could not load YouTube connections. Please retry.');
      const data = await response.json();
      if(sequence!==this.requestSequence) return;
      this.configured.set(data.configured); this.connections.set(data.connections);
      if(this.connection()) {
        const result = await fetch('/api/youtube/'+this.active()+'?days='+this.range());
        const report = await result.json();
        if(!result.ok) throw Error(report.message ?? 'Could not load channel reports.');
        if(sequence===this.requestSequence) this.report.set(report);
      }
    } catch(error) { if(sequence===this.requestSequence) this.message.set(error instanceof Error ? error.message : 'Could not load YouTube.'); }
    finally { if(sequence===this.requestSequence) this.busy.set(false); }
  }
  async connect() {
    this.busy.set(true); this.message.set('');
    try {
      const result = await this.auth.request('/api/youtube/connect',{slot:this.active()});
      const data = await result.json(); if(!result.ok) throw Error(data.message);
      const target = new URL(data.url); if(target.origin!=='https://accounts.google.com') throw Error('Invalid Google connection address.');
      location.assign(target.href);
    } catch(error) { this.message.set(error instanceof Error?error.message:'Could not start Google connection.'); this.busy.set(false); }
  }
  async disconnect() {
    if(!confirm('Disconnect this channel from Momentum? You can connect it again later.')) return;
    this.busy.set(true);
    try { const result=await this.auth.request('/api/youtube/'+this.active()+'/disconnect');
      if(!result.ok) throw Error('Could not disconnect. Please retry.'); await this.load();
    } catch(error) {this.message.set((error as Error).message);this.busy.set(false);}
  }
}

