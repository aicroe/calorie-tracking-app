import { Mocked, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import {
  Router,
  RedirectCommand,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
} from '@angular/router';
import { firstValueFrom, Observable, of, throwError } from 'rxjs';

import { userResolver } from './user-resolver';
import { AuthService } from '../auth-service';
import { UserService } from '../user-service';
import { User } from '../models/user';

describe('userResolver', () => {
  let authServiceMock: Mocked<AuthService>;
  let userServiceMock: Mocked<UserService>;
  let routerMock: Mocked<Router>;

  const runInterceptor = () =>
    TestBed.runInInjectionContext(() => {
      return userResolver(
        null as unknown as ActivatedRouteSnapshot,
        null as unknown as RouterStateSnapshot,
      );
    });

  beforeEach(() => {
    authServiceMock = {
      isLoggedIn: vi.fn(),
      removeToken: vi.fn(),
    } as unknown as Mocked<AuthService>;

    userServiceMock = {
      getUser: vi.fn(),
    } as unknown as Mocked<UserService>;

    routerMock = {
      parseUrl: vi.fn((url: string) => url),
    } as unknown as Mocked<Router>;

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: authServiceMock },
        { provide: UserService, useValue: userServiceMock },
        { provide: Router, useValue: routerMock },
      ],
    });
  });

  it('should redirect to /enter when user is not logged in', () => {
    authServiceMock.isLoggedIn.mockReturnValue(false);

    const result = runInterceptor();

    expect(result).toBeInstanceOf(RedirectCommand);
    expect(routerMock.parseUrl).toHaveBeenCalledWith('/enter');
  });

  it('should resolve with user data when user is logged in and getUser succeeds', async () => {
    const mockUser: User = {
      id: '1',
      username: 'johndoe',
      name: 'John',
      lastName: 'Doe',
      calorieLimit: 2000,
      role: 'user',
    };

    authServiceMock.isLoggedIn.mockReturnValue(true);
    userServiceMock.getUser.mockReturnValue(of(mockUser));

    const result = runInterceptor();
    expect(result).toBeInstanceOf(Observable);

    const user = await firstValueFrom(result as Observable<User>);
    expect(user).toEqual(mockUser);
  });

  it('should redirect to /enter and remove token when getUser fails', async () => {
    authServiceMock.isLoggedIn.mockReturnValue(true);
    userServiceMock.getUser.mockReturnValue(
      throwError(() => new Error('Failed to fetch user')),
    );

    const result = runInterceptor();
    expect(result).toBeInstanceOf(Observable);

    const redirectCommand = await firstValueFrom(
      result as Observable<RedirectCommand>,
    );
    expect(redirectCommand).toBeInstanceOf(RedirectCommand);
    expect(authServiceMock.removeToken).toHaveBeenCalled();
    expect(routerMock.parseUrl).toHaveBeenCalledWith('/enter');
  });
});
