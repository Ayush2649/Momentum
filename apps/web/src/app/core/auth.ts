import { Injectable, signal, inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

@Injectable({providedIn:'root'})
export class Auth {
  readonly user = signal<{email:string}|null>(null);
  async session(): Promise<boolean> {
    const response = await fetch('/api/auth/me', {credentials:'same-origin'});
    if(response.status===401) { this.user.set(null); return false; }
    if(!response.ok) throw Error('The server is unavailable. Please retry.');
    this.user.set(await response.json()); return true;
  }
  async request(path:string, body?:unknown, method='POST'):Promise<Response> {
    const csrf=await fetch('/api/auth/csrf', {credentials:'same-origin'});
    if(!csrf.ok) throw Error('Could not establish a secure session. Please retry.');
    const {token}=await csrf.json();
    return fetch(path,{method,credentials:'same-origin',headers:{'Content-Type':'application/json','X-CSRF-TOKEN':token},body:body===undefined?undefined:JSON.stringify(body)});
  }
  async login(email:string,password:string) {
    const response=await this.request('/api/auth/login',{email,password});
    if(!response.ok) throw Error(response.status===429?'Too many attempts. Please wait a minute.':response.status===503?'The service is not ready or temporarily unavailable. Please retry shortly.':'Unable to sign in. Check your details and confirm your email if you just signed up.');
    if (!await this.session()) throw Error('Sign-in could not be completed. Please try again.');
  }
  async logout(all=false) {
    const response=await this.request(all?'/api/auth/revoke-sessions':'/api/auth/logout');
    if(!response.ok && response.status!==401) throw Error('Sign-out failed. Please retry.');
    this.user.set(null);
    // Full navigation clears all in-memory private drafts and cached records.
    location.assign('/login');
  }
}
export const authenticated: CanActivateFn = async () => {
  const auth=inject(Auth),router=inject(Router);
  try { return await auth.session() || router.createUrlTree(['/login']); }
  catch { return router.createUrlTree(['/login'],{queryParams:{unavailable:'1'}}); }
};
export const signedOutOnly: CanActivateFn = async () => {
  const auth=inject(Auth),router=inject(Router);
  try { return await auth.session() ? router.createUrlTree(['/overview']) : true; }
  catch { return true; }
};
