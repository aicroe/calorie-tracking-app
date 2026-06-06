import { Injectable, Signal, signal } from '@angular/core';

export interface Toast {
  message: string;
  type: 'info' | 'success' | 'error';
  delay?: number;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  #toasts = signal<Toast[]>([]);

  getToasts(): Signal<Toast[]> {
    return this.#toasts.asReadonly();
  }

  info(message: string): void {
    this.show({ message, type: 'info' });
  }

  success(message: string): void {
    this.show({ message, type: 'success', delay: 10000 });
  }

  error(message: string): void {
    this.show({ message, type: 'error', delay: 15000 });
  }

  show(toast: Toast): void {
    this.#toasts.update((toasts) => [...toasts, toast]);
  }

  remove(toast: Toast): void {
    this.#toasts.update((toasts) =>
      toasts.filter((t) => t !== toast),
    );
  }

  clear() {
    this.#toasts.set([]);
  }
}
