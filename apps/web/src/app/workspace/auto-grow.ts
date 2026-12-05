import { Directive, ElementRef, HostListener, afterEveryRender, inject } from '@angular/core';

/** Keep the journal on one scroll surface instead of scrolling inside each answer. */
@Directive({ selector: 'textarea[appAutoGrow]' })
export class AutoGrow {
  private readonly element = inject<ElementRef<HTMLTextAreaElement>>(ElementRef);
  private previousValue: string | undefined;
  constructor() {
    // ngModel can populate a saved answer after the initial view is created.
    afterEveryRender(() => {
      if (this.element.nativeElement.value !== this.previousValue) this.resize();
    });
  }
  @HostListener('input') resize() {
    const field = this.element.nativeElement;
    this.previousValue = field.value;
    field.style.height = 'auto';
    field.style.height = field.scrollHeight + 'px';
  }
  @HostListener('window:resize') onResize() { this.resize(); }
}
