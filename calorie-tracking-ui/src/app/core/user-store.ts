import {
  patchState,
  signalStore,
  withComputed,
  withMethods,
  withState,
} from '@ngrx/signals';

import { User } from './models/user';

interface UserState {
  user: User | null;
}

const initialState: UserState = {
  user: null,
};

export const UserStore = signalStore(
  withState(initialState),
  withComputed(({ user }) => ({
    role: () => user()?.role ?? null,
    calorieLimit: () => user()?.calorieLimit ?? Infinity,
    defaultLocation: () => {
      if (user()?.role === 'user') {
        return '/food-entries';
      }
      if (user()?.role === 'admin') {
        return '/report';
      }
      return null;
    },
  })),
  withMethods((store) => ({
    setUser(user: User) {
      patchState(store, { user });
    },
  })),
);
