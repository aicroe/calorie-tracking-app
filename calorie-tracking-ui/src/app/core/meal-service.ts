import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { Meal } from './models/meal';

@Injectable({ providedIn: 'root' })
export class MealService {
  #http = inject(HttpClient);

  getMeals(): Observable<Meal[]> {
    const url = '/api/meals';

    return this.#http.get<Meal[]>(url);
  }
}
