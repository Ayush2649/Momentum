import { AuthScene } from './auth-scene';
import { PasswordToggle } from './password-toggle';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Auth } from '../core/auth';
@Component({selector:'app-login',imports:[FormsModule, RouterLink, PasswordToggle, AuthScene],template:`
<div class="auth-layout"><app-auth-scene /><main class="auth-page"><a class="brand" href="/"><img src="momentum.svg" width="40" height="40" alt=""/><strong>momentum</strong></a>
<h1>Your private workspace.</h1><p>Sign in to your goals, reflections and plans.</p>
@if(created){<p role="status">{{confirmEmail ? 'Check your email to confirm your account. Open the link in this browser, then sign in.' : 'Account created. Sign in to get started.'}}</p>}
@if(confirmationFailed){<p role="alert">This email link expired or was opened in a different browser. Try signing in, or request a password recovery email here.</p>}
<form (ngSubmit)="submit()"><label>Email<input name="email" type="email" autocomplete="username" required maxlength="256" [(ngModel)]="email"></label>
<div class="password-control"><label for="login-passwordField">Password</label><span class="password-field"><input id="login-passwordField" #passwordField name="password" type="password" autocomplete="current-password" required maxlength="256" [(ngModel)]="password"><app-password-toggle [field]="passwordField" label="password" /></span></div>
@if(error){<p role="alert">{{error}}</p>}<button class="primary" [disabled]="busy">{{busy?'Signing in…':'Sign in'}}</button></form>
<p>New to Momentum? <a routerLink="/signup">Create account</a></p>
<p><a routerLink="/recover">Forgot your password?</a></p>
</main></div>`})
export class Login {
 private readonly changeDetector=inject(ChangeDetectorRef);
 created=inject(ActivatedRoute).snapshot.queryParamMap.get('created')==='1';
 confirmEmail=inject(ActivatedRoute).snapshot.queryParamMap.get('confirm')==='1';
 confirmationFailed=inject(ActivatedRoute).snapshot.queryParamMap.get('confirmation')==='failed';
 auth=inject(Auth); router=inject(Router); email='';password='';busy=false;error='';
 async submit(){if(this.busy)return;this.busy=true;this.error='';try{await this.auth.login(this.email,this.password);this.password='';location.replace('/overview');}catch(e){this.error=(e as Error).message;this.password='';}finally{this.busy=false;this.changeDetector.markForCheck();}}
}
