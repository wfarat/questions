import { Injectable } from '@angular/core';
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import {environment} from '../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class Firebase {
  private readonly firebaseConfig = environment.firebase;
  private readonly app = initializeApp(this.firebaseConfig);
  public readonly auth = getAuth(this.app);
  public readonly db = getFirestore(this.app);

}
