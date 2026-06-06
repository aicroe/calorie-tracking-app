import { Component, inject } from '@angular/core';

import { FullNamePipe } from '../shared/full-name/full-name-pipe';
import { ReportStore } from './report-store';

@Component({
  selector: 'app-report',
  imports: [FullNamePipe],
  templateUrl: './report.html',
  styleUrl: './report.scss',
  providers: [ReportStore],
})
export class Report {
  #reportStore = inject(ReportStore);

  analytics = this.#reportStore.analytics;

  constructor() {
    this.#reportStore.load();
  }
}
