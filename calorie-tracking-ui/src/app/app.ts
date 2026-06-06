import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { ToastsContainer } from './shared/toasts-container/toasts-container';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastsContainer],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
