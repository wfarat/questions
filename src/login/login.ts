import {Component, inject, model, output} from '@angular/core';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import {Firebase} from '../firebase/firebase';

@Component({
  selector: 'app-login',
  imports: [],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly firebaseService = inject(Firebase);
  setGuest = output<void>();
  loginAsGuest() {
    this.setGuest.emit();
  }
  async loginWithGoogle() {
    try {
      const provider = new GoogleAuthProvider();

      await signInWithPopup(this.firebaseService.auth, provider);


    } catch (error: any) {
      console.error(error);
    }
  }
}
