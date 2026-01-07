import {Component, computed, inject, signal} from '@angular/core';
import {RouterLink, RouterLinkActive, RouterOutlet} from '@angular/router';
import {Question} from '../question/question';
import {Auth} from '../auth/auth';
import {Login} from '../login/login';
import {NgbCollapse} from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-root',
  imports: [Login, RouterOutlet, RouterLinkActive, RouterLink, NgbCollapse],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private readonly auth = inject(Auth);
  protected readonly isGuest = signal(false);
  protected readonly isLoggedIn = computed(() => this.auth.user() !== null);
  isMenuCollapsed= signal(true);
}
