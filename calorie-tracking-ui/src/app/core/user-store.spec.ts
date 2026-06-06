import { TestBed } from '@angular/core/testing';

import { User } from './models/user';
import { UserStore } from './user-store';

describe('UserStore', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [UserStore],
    });
  });

  it('should have initial state with user as null', () => {
    const store = TestBed.inject(UserStore);

    expect(store.user()).toBeNull();
  });

  it('should set a user', () => {
    const store = TestBed.inject(UserStore);
    const mockUser: User = {
      id: '1',
      username: 'johndoe',
      name: 'John',
      lastName: 'Doe',
      calorieLimit: 2000,
      role: 'user',
    };

    store.setUser(mockUser);

    expect(store.user()).toEqual(mockUser);
  });

  it('should return null role when user is null', () => {
    const store = TestBed.inject(UserStore);

    expect(store.role()).toBeNull();
  });

  it('should return user role when user is set', () => {
    const store = TestBed.inject(UserStore);
    const mockUser: User = {
      id: '1',
      username: 'johndoe',
      name: 'John',
      lastName: 'Doe',
      calorieLimit: 2000,
      role: 'user',
    };

    store.setUser(mockUser);

    expect(store.role()).toBe('user');
  });

  it('should return admin role when user is admin', () => {
    const store = TestBed.inject(UserStore);
    const adminUser: User = {
      id: '2',
      username: 'admin',
      name: 'Admin',
      lastName: 'User',
      calorieLimit: 3000,
      role: 'admin',
    };

    store.setUser(adminUser);

    expect(store.role()).toBe('admin');
  });

  it('should return Infinity for calorieLimit when user is null', () => {
    const store = TestBed.inject(UserStore);

    expect(store.calorieLimit()).toBe(Infinity);
  });

  it('should return user calorieLimit when user is set', () => {
    const store = TestBed.inject(UserStore);
    const mockUser: User = {
      id: '1',
      username: 'johndoe',
      name: 'John',
      lastName: 'Doe',
      calorieLimit: 2500,
      role: 'user',
    };

    store.setUser(mockUser);

    expect(store.calorieLimit()).toBe(2500);
  });

  it('should return /food-entries as defaultLocation for regular users', () => {
    const store = TestBed.inject(UserStore);
    const mockUser: User = {
      id: '1',
      username: 'johndoe',
      name: 'John',
      lastName: 'Doe',
      calorieLimit: 2000,
      role: 'user',
    };

    store.setUser(mockUser);

    expect(store.defaultLocation()).toBe('/food-entries');
  });

  it('should return /report as defaultLocation for admin users', () => {
    const store = TestBed.inject(UserStore);
    const adminUser: User = {
      id: '2',
      username: 'admin',
      name: 'Admin',
      lastName: 'User',
      calorieLimit: 3000,
      role: 'admin',
    };

    store.setUser(adminUser);

    expect(store.defaultLocation()).toBe('/report');
  });

  it('should return null as defaultLocation when user is null', () => {
    const store = TestBed.inject(UserStore);

    expect(store.defaultLocation()).toBeNull();
  });
});
