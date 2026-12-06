import { Directive, ElementRef, HostListener, afterEveryRender, inject, OnDestroy } from '@angular/core';

/** Keep the journal on one scroll surface instead of scrolling inside each answer. */
@Directive({ selector: 'textarea[appAutoGrow]' })
export class AutoGrow implements OnDestroy {
  private readonly element = inject<ElementRef<HTMLTextAreaElement>>(ElementRef);
  private previousValue: string | undefined;
  private observer?: ResizeObserver;
  constructor() {
    const scrollArea = this.element.nativeElement.closest('.journal-scroll');
    if (scrollArea) {
      this.observer = new ResizeObserver(() => this.resize());
      this.observer.observe(scrollArea);
    }
    // ngModel can populate a saved answer after the initial view is created.
    afterEveryRender(() => {
      if (this.element.nativeElement.value !== this.previousValue) this.resize();
    });
  }
  @HostListener('input') resize() {
    const field = this.element.nativeElement;
    this.previousValue = field.value;
    const available = field.closest('.journal-scroll')?.clientHeight ?? window.innerHeight;
    const cap = Math.max(96, available - 48);
    // Do not reset height on every keystroke once capped: that would reset
    // internal scrolling and fight the browser's native caret tracking.
    if (document.activeElement === field && Math.abs(field.offsetHeight - cap) < 2 && field.scrollHeight >= cap) return;
    const previousScroll = field.scrollTop;
    field.style.height = 'auto';
    // A long entry must scroll internally while typing, so its caret can stay
    // above a mobile keyboard instead of inside a several-screen-tall field.
    field.style.height = Math.min(field.scrollHeight, cap) + 'px';
    field.scrollTop = previousScroll;
  }
  ngOnDestroy() { this.observer?.disconnect(); }
  @HostListener('window:resize') onResize() { this.resize(); }
}
