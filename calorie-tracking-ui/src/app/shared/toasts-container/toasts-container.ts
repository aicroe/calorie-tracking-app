import { Component, inject } from '@angular/core';
import { NgbToast } from '@ng-bootstrap/ng-bootstrap/toast';

import { Toast, ToastService } from '../../core/toasts-service';

@Component({
  selector: 'app-toasts-container',
  imports: [NgbToast],
  templateUrl: './toasts-container.html',
  host: {
    class: 'position-fixed top-0 end-0',
    '[class.p-3]': 'toasts().length > 0',
    style: 'z-index: 1200',
    'aria-live': 'polite',
    'aria-atomic': 'true"',
  },
})
export class ToastsContainer {
  #toastService = inject(ToastService);

  toasts = this.#toastService.getToasts();

  remove(toast: Toast): void {
    this.#toastService.remove(toast);
  }
}
