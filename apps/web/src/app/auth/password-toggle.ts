import { Component, input, signal } from '@angular/core';
import { Eye, EyeOff, LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-password-toggle',
  imports: [LucideAngularModule],
  template: `<button type="button" class="password-toggle"
    [attr.aria-label]="(visible() ? 'Hide ' : 'Show ') + label()"
    [attr.aria-pressed]="visible()" (click)="toggle()">
    <lucide-icon [img]="visible() ? eyeOff : eye" [size]="20" aria-hidden="true" />
  </button>`,
})
export class PasswordToggle {
  readonly field = input.required<HTMLInputElement>();
  readonly label = input('password');
  readonly visible = signal(false);
  readonly eye = Eye;
  readonly eyeOff = EyeOff;
  toggle() {
    this.visible.update(value => !value);
    this.field().type = this.visible() ? 'text' : 'password';
  }
}
