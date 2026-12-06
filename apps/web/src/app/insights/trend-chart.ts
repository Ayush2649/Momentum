import { Component, ElementRef, OnDestroy, effect, input, signal, viewChild } from '@angular/core';
import Chart from 'chart.js/auto';

@Component({
  selector:'app-trend-chart',
  template:`<div class="trend-canvas"><canvas #canvas role="img" [attr.aria-label]="label()"></canvas></div>
    <details class="chart-data"><summary>View chart data</summary><div class="chart-table"><table>
      <caption>{{ label() }}</caption><thead><tr><th scope="col">Period</th><th scope="col">{{ unit() }}</th></tr></thead>
      <tbody>@for (name of labels(); track $index; let i = $index) {<tr><th scope="row">{{ name }}</th><td>{{ values()[i] ?? 'Not reported' }}</td></tr>}</tbody>
    </table></div></details>`,
})
export class TrendChart implements OnDestroy {
  label = input.required<string>(); unit = input('Count');
  labels = input.required<string[]>(); values = input.required<(number|null)[]>();
  kind = input<'line'|'bar'>('line');
  private canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  private chart?: Chart;
  private theme = signal(0);
  private observer = new MutationObserver(() => this.theme.update(v => v+1));
  constructor() {
    this.observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    effect(() => {
      this.theme();
      const canvas = this.canvas()?.nativeElement, values = this.values(), labels = this.labels();
      const kind = this.kind(), unit = this.unit();
      this.chart?.destroy();
      if (!canvas) return;
      const css = getComputedStyle(document.documentElement), accent = css.getPropertyValue('--accent').trim();
      this.chart = new Chart(canvas,{type:kind,data:{labels,datasets:[{label:unit,data:values,
        borderColor:accent,backgroundColor:accent,borderWidth:2,pointRadius:values.length>35?0:3,
        tension:0.25,spanGaps:false,borderRadius:kind==='bar'?5:0}]},options:{
        responsive:true,maintainAspectRatio:false,animation:false,
        interaction:{mode:'index',intersect:false},plugins:{legend:{display:false}},
        scales:{x:{grid:{display:false},ticks:{color:css.getPropertyValue('--muted'),maxTicksLimit:6,maxRotation:0}},
          y:{beginAtZero:true,ticks:{color:css.getPropertyValue('--muted'),precision:0},grid:{color:css.getPropertyValue('--line')}}}
      }});
    });
  }
  ngOnDestroy() { this.observer.disconnect(); this.chart?.destroy(); }
}
