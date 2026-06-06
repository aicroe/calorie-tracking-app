import {
  Component,
  inject,
  OnDestroy,
  output,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';

import {
  FoodEntry,
  NewFoodEntry,
  UpdateFoodEntry,
} from '../../core/models/food-entry';
import { MealsStore } from '../meals-store';
import { UsersStore } from '../users-store';
import { FullNamePipe } from '../../shared/full-name/full-name-pipe';

function getDateAsString(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
}

@Component({
  selector: 'app-food-entry-modal',
  imports: [ReactiveFormsModule, FullNamePipe],
  templateUrl: './food-entry-modal.html',
  providers: [UsersStore],
})
export class FoodEntryModal implements OnDestroy {
  #modalService = inject(NgbModal);
  #mealsStore = inject(MealsStore);
  #usersStore = inject(UsersStore);
  #activeModal: NgbModalRef | null = null;

  created = output<NewFoodEntry>();
  updated = output<{ entryId: string; entry: UpdateFoodEntry }>();
  content = viewChild.required<TemplateRef<unknown>>('content');

  meals = this.#mealsStore.meals;
  users = this.#usersStore.users;
  saving = signal(false);
  editingEntryId = signal<string | null>(null);
  formGroup = new FormGroup({
    food: new FormControl('', {
      nonNullable: true,
      validators: Validators.required,
    }),
    calorie: new FormControl('100', {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1)],
    }),
    date: new FormControl(getDateAsString(new Date()), {
      nonNullable: true,
      validators: [Validators.required],
    }),
    mealId: new FormControl<string | null>(null),
    userId: new FormControl<string | null>(
      { value: null, disabled: true },
      {
        validators: Validators.required,
      },
    ),
  });

  ngOnDestroy(): void {
    this.close();
  }

  open({
    includeUserField = false,
    editingEntry = null as FoodEntry | null,
  } = {}): void {
    if (editingEntry) {
      const { id, food, calorie, mealId, timestamp } = editingEntry;
      this.editingEntryId.set(id);
      this.formGroup.reset({
        food,
        calorie: String(calorie),
        mealId: mealId ? mealId : undefined,
        date: getDateAsString(new Date(timestamp)),
      });
    } else {
      this.formGroup.reset();
    }

    if (includeUserField) {
      this.formGroup.controls.userId.enable();
      this.#usersStore.load();
    } else {
      this.formGroup.controls.userId.disable();
    }

    this.#activeModal = this.#modalService.open(this.content());
  }

  close(): void {
    this.#activeModal?.close();
    this.#activeModal = null;
  }

  submit(): void {
    const { food, calorie, mealId, date, userId } =
      this.formGroup.getRawValue();
    const timestamp = new Date(date).getTime();

    const entry = {
      timestamp: isNaN(timestamp) ? Date.now() : timestamp,
      food,
      calorie: Number(calorie),
      mealId: mealId ? mealId : null,
    };

    const entryId = this.editingEntryId();
    if (entryId) {
      this.updated.emit({ entryId, entry });
    } else {
      this.created.emit({
        ...entry,
        ...(userId ? { userId } : null),
      });
    }
  }
}
