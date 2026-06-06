import { Component, inject, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import { AuthService } from '../core/auth-service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-enter',
  imports: [ReactiveFormsModule],
  templateUrl: './enter.html',
  styleUrl: './enter.scss',
})
export class Enter {
  #authService = inject(AuthService);
  #router = inject(Router);

  formGroup = new FormGroup({
    username: new FormControl('', {
      nonNullable: true,
      validators: Validators.required,
    }),
  });
  requesting = signal(false);

  submit(): void {
    this.requesting.set(true);
    this.#authService
      .requestToken(this.formGroup.getRawValue())
      .subscribe({
        next: () => {
          this.#router.navigateByUrl('/food-entries');
          this.requesting.set(false);
        },
        error: () => {
          this.requesting.set(false);
        },
      });
  }
}
