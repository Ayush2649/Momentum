import { AuthScene } from './auth-scene';
import { PasswordToggle } from './password-toggle';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../core/auth';

@Component({
  selector: 'app-signup',
  imports: [FormsModule, RouterLink, PasswordToggle, AuthScene],
  template: `
    <div class="auth-layout"><app-auth-scene /><main class="auth-page">
      <a class="brand" routerLink="/login"><img src="momentum.svg" width="40" height="40" alt="" /><strong>momentum</strong></a>
      <h1>Create your account.</h1>
      <p>A private space for your goals, reflections and plans.</p>
      <form #form="ngForm" (ngSubmit)="form.valid && submit()">
        <label>Email<input name="email" type="email" email autocomplete="username" required maxlength="256" [(ngModel)]="email" /></label>
        <div class="password-control"><label for="signup-passwordField">Password</label><span class="password-field"><input id="signup-passwordField" #passwordField name="password" type="password" autocomplete="new-password" required minlength="12" maxlength="256" aria-describedby="password-help" [(ngModel)]="password" ><app-password-toggle [field]="passwordField" label="password" /></span></div>
        <p id="password-help">Use a unique passphrase of at least 12 characters.</p>
        <div class="password-control"><label for="signup-confirmPasswordField">Confirm password</label><span class="password-field"><input id="signup-confirmPasswordField" #confirmPasswordField name="confirmPassword" type="password" autocomplete="new-password" required maxlength="256" [(ngModel)]="confirmation" ><app-password-toggle [field]="confirmPasswordField" label="confirm password" /></span></div>
        @if (error) { <p role="alert">{{ error }}</p> }
        <button class="primary" [disabled]="busy || form.invalid">{{ busy ? 'Creating account…' : 'Create account' }}</button>
      </form>
      <p>Already have an account? <a routerLink="/login">Sign in</a></p>
    </main></div>
  `,
})
export class Signup {
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  email = '';
  password = '';
  confirmation = '';
  busy = false;
  error = '';

  async submit() {
    if (this.busy) return;
    this.error = '';
    if (this.password !== this.confirmation) {
      this.error = 'The passwords do not match.';
      return;
    }
    this.busy = true;
    try {
      const response = await this.auth.request('/api/auth/register', {
        email: this.email.trim(), password: this.password,
      });
      if (!response.ok) {
        if (response.status === 429) throw Error('Too many attempts. Please wait a minute and try again.');
        throw Error('Unable to create this account. Check your details or sign in if you already have an account.');
      }
      this.password = this.confirmation = '';
      const result = await response.json();
      if (result.confirmationRequired) {
        await this.router.navigate(['/login'], { queryParams: { created: '1', confirm: '1' } });
      } else {
        // A fresh page also initializes the authenticated shell when confirmations are off.
        location.replace('/overview');
      }
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Unable to connect. Please try again.';
    } finally {
      this.busy = false;
      this.changeDetector.markForCheck();
    }
  }
}
