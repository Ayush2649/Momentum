import { PasswordToggle } from './password-toggle';
import {ChangeDetectorRef,Component,inject} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {Auth} from '../core/auth';
@Component({selector:'app-account',imports:[FormsModule, PasswordToggle],template:`
<section class="simple-section"><h2>Account security</h2><p>Signed in as {{auth.user()?.email}}</p>
<form (ngSubmit)="changePassword()" class="account-form"><div class="password-control"><label for="account-currentPasswordField">Current password</label><span class="password-field"><input id="account-currentPasswordField" #currentPasswordField name="currentPassword" type="password" autocomplete="current-password" required maxlength="256" [(ngModel)]="current"><app-password-toggle [field]="currentPasswordField" label="current password" /></span></div>
<div class="password-control"><label for="account-newPasswordField">New password</label><span class="password-field"><input id="account-newPasswordField" #newPasswordField name="newPassword" type="password" autocomplete="new-password" required minlength="12" maxlength="256" [(ngModel)]="next"><app-password-toggle [field]="newPasswordField" label="new password" /></span></div>
<p class="muted">Use a unique passphrase of at least 12 characters. Changing it signs you out on every device.</p>
<button [disabled]="busy">Change password</button></form>
<div class="account-actions"><button (click)="signOut(false)" [disabled]="busy">Sign out</button><button (click)="signOut(true)" [disabled]="busy">Sign out all devices</button></div>
@if(message){<p role="status">{{message}}</p>}</section>`})
export class Account {
 private readonly changeDetector=inject(ChangeDetectorRef);
 auth=inject(Auth); current='';next='';busy=false;message='';
 async changePassword(){this.busy=true;this.message='';try{const response=await this.auth.request('/api/auth/password',{currentPassword:this.current,newPassword:this.next});if(!response.ok)throw Error('Could not change password. Check your current password and use at least 12 characters.');this.current='';this.next='';this.auth.user.set(null);location.assign('/login');}catch(e){this.message=(e as Error).message;}finally{this.busy=false;this.changeDetector.markForCheck();}}
 async signOut(all:boolean){this.busy=true;try{await this.auth.logout(all);}catch(e){this.message=(e as Error).message;this.busy=false;this.changeDetector.markForCheck();}}
}
