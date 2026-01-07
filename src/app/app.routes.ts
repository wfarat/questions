import { Routes } from '@angular/router';
import {List} from '../question/list/list';
import {Details} from '../question/details/details';
import {Question} from '../question/question';

export const routes: Routes = [
  { path: 'questions', component: List },
  { path: 'questions/new', component: Question },
  { path: 'questions/:id', component: Details },
  { path: '', redirectTo: 'questions', pathMatch: 'full' }
];
