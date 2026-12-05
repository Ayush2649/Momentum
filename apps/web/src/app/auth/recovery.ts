import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Auth } from '../core/auth';
import { AuthScene } from './auth-scene';
import { PasswordToggle } from './password-toggle';

@Component({
  selector: 'app-recovery', imports: [FormsModule, RouterLink, AuthScene, PasswordToggle],
  template: `
    <div class="auth-layout"><app-auth-scene/><main class="auth-page">
      <a class="brand" routerLink="/login"><img src="momentum.svg" width="40" height="40" alt=""/><strong>momentum</strong></a>
      <h1>{{reset ? 'A fresh start.' : 'Find your way back.'}}</h1>
      <p>{{reset ? 'Choose a new passphrase for your account.' : 'Request a password reset link. Open it in this browser.'}}</p>
      <form #form="ngForm" (ngSubmit)="form.valid && submit()">
        @if(reset){
          <div class="password-control"><label for="reset-password">New password</label><span class="password-field">
            <input id="reset-password" #field name="password" type="password" autocomplete="new-password" required minlength="12" maxlength="256" [(ngModel)]="password"/>
            <app-password-toggle [field]="field" label="new password"/>
          </span></div>
          <div class="password-control"><label for="reset-confirm">Confirm password</label><span class="password-field">
            <input id="reset-confirm" #confirmationField name="confirmation" type="password" autocomplete="new-password" required maxlength="256" [(ngModel)]="confirmation"/>
            <app-password-toggle [field]="confirmationField" label="confirm password"/>
          </span></div>
          <p>Use at least 12 characters. You will sign in again afterwards.</p>
        } @else {
          <label>Email<input name="email" type="email" email autocomplete="username" required maxlength="256" [(ngModel)]="email"/></label>
        }
        @if(message){<p role="status">{{message}}</p>}
        <button class="primary" [disabled]="busy || form.invalid">{{busy ? 'Please wait…' : reset ? 'Save password' : 'Send reset link'}}</button>
      </form><p><a routerLink="/login">Back to sign in</a></p>
    </main></div>`
})
export class Recovery {
  private readonly auth = inject(Auth);
  private readonly changes = inject(ChangeDetectorRef);
  readonly reset = inject(ActivatedRoute).snapshot.routeConfig?.path === 'reset-password';
  email = ''; password = ''; confirmation = ''; message = ''; busy = false;
  async submit() {
    if (this.busy) return;
    if (this.reset && this.password !== this.confirmation) { this.message = 'The passwords do not match.'; return; }
    this.busy = true; this.message = '';
    try {
      const response = await this.auth.request(this.reset ? '/api/auth/reset-password' : '/api/auth/recover',
        this.reset ? {newPassword: this.password} : {email: this.email.trim()});
      if (!response.ok) {
        const result = await response.json();
        throw Error(result.message || 'Unable to complete this request. Please retry.');
      }
      if (this.reset) { this.password = this.confirmation = ''; location.replace('/login'); }
      else this.message = 'If this account exists, a recovery email has been requested. Check your inbox and spam folder.';
    } catch (error) { this.message = error instanceof Error ? error.message : 'Please retry.'; }
    finally { this.busy = false; this.changes.markForCheck(); }
  }
}
