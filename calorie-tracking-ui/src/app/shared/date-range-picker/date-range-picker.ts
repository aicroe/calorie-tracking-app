import { DatePipe } from '@angular/common';
import {
  Component,
  effect,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { NgbPopover } from '@ng-bootstrap/ng-bootstrap';
import {
  NgbDate,
  NgbDatepicker,
} from '@ng-bootstrap/ng-bootstrap/datepicker';

@Component({
  selector: 'app-date-range-picker',
  imports: [DatePipe, NgbDatepicker, NgbPopover],
  templateUrl: './date-range-picker.html',
  styleUrl: './date-range-picker.scss',
})
export class DateRangePicker {
  dateRange = model.required<{ from: number; to: number }>();
  popover = viewChild(NgbPopover);

  fromDate = signal<NgbDate | null>(null);
  toDate = signal<NgbDate | null>(null);
  hoveredDate = signal<NgbDate | null>(null);

  constructor() {
    effect(() => {
      const fromDate = new Date(this.dateRange().from);
      const toDate = new Date(this.dateRange().to);

      this.fromDate.set(
        new NgbDate(
          fromDate.getFullYear(),
          fromDate.getMonth() + 1,
          fromDate.getDate(),
        ),
      );
      this.toDate.set(
        new NgbDate(
          toDate.getFullYear(),
          toDate.getMonth() + 1,
          toDate.getDate(),
        ),
      );
    });
  }

  toggle(): void {
    this.popover()?.toggle();
  }

  selectDateRange(): void {
    const fromDate = this.fromDate();
    const toDate = this.toDate();
    if (!fromDate || !toDate) {
      return;
    }

    const from = new Date(
      fromDate.year,
      fromDate.month - 1,
      fromDate.day,
      0,
      0,
      0,
      0,
    );
    const to = new Date(
      toDate.year,
      toDate.month - 1,
      toDate.day,
      23,
      59,
      59,
      999,
    );

    this.dateRange.set({ from: from.getTime(), to: to.getTime() });
    this.popover()?.close();
  }

  onDateSelection(date: NgbDate) {
    if (!this.fromDate() && !this.toDate()) {
      this.fromDate.set(date);
    } else if (
      this.fromDate() &&
      !this.toDate() &&
      date.after(this.fromDate())
    ) {
      this.toDate.set(date);
    } else {
      this.toDate.set(null);
      this.fromDate.set(date);
    }
  }

  isHovered(date: NgbDate) {
    return (
      this.fromDate() &&
      !this.toDate() &&
      this.hoveredDate() &&
      date.after(this.fromDate()) &&
      date.before(this.hoveredDate())
    );
  }

  isInside(date: NgbDate) {
    return (
      this.toDate() &&
      date.after(this.fromDate()) &&
      date.before(this.toDate())
    );
  }

  isRange(date: NgbDate) {
    return (
      date.equals(this.fromDate()) ||
      (this.toDate && date.equals(this.toDate())) ||
      this.isInside(date) ||
      this.isHovered(date)
    );
  }
}
