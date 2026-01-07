import {Injectable, inject, signal} from '@angular/core';
import { onAuthStateChanged, User } from 'firebase/auth';
import {Firebase} from '../firebase/firebase';
@Injectable({
  providedIn: 'root',
})
export class Auth {
  private auth = inject(Firebase).auth;
  public readonly user = signal<User|null>(null);
  constructor() {
    onAuthStateChanged(this.auth, (user) => {
      this.user.set(user);
    });
  }
}
