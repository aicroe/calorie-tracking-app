import { Mocked, vi } from 'vitest';
import { inject, Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
  HttpStatusCode,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { Router } from '@angular/router';

import { errorHandlerInterceptor } from './error-handler-interceptor';
import { AuthService } from '../auth-service';
import { ToastService } from '../toasts-service';

@Injectable()
class TestService {
  #http = inject(HttpClient);

  get = (url: string) => this.#http.get(url);
}

describe('errorHandlerInterceptor', () => {
  let authService: Mocked<AuthService>;
  let toastService: Mocked<ToastService>;
  let router: Mocked<Router>;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    authService = {
      removeToken: vi.fn(),
    } as unknown as Mocked<AuthService>;

    toastService = {
      error: vi.fn(),
    } as unknown as Mocked<ToastService>;

    router = {
      navigateByUrl: vi.fn(),
    } as unknown as Mocked<Router>;

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: ToastService, useValue: toastService },
        { provide: Router, useValue: router },
        TestService,
        provideHttpClient(
          withInterceptors([errorHandlerInterceptor]),
        ),
        provideHttpClientTesting(),
      ],
    });

    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should show an error toast for non-401 HTTP failures', () => {
    const service = TestBed.inject(TestService);

    service.get('/api/config').subscribe({
      error: (error) => expect(error).toBeTruthy(),
    });

    const req = httpTesting.expectOne('/api/config');
    req.flush(
      { error: 'Not found' },
      { status: 404, statusText: 'Not Found' },
    );

    expect(toastService.error).toHaveBeenCalledWith('Not found');
    expect(authService.removeToken).not.toHaveBeenCalled();
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('should remove token and navigate to /enter on unauthorized errors', () => {
    const service = TestBed.inject(TestService);

    service.get('/api/config').subscribe({
      error: (error) => expect(error).toBeTruthy(),
    });

    const req = httpTesting.expectOne('/api/config');
    req.flush(
      { error: 'Unauthorized access' },
      {
        status: HttpStatusCode.Unauthorized,
        statusText: 'Unauthorized',
      },
    );

    expect(toastService.error).toHaveBeenCalledWith(
      'Unauthorized access',
    );
    expect(authService.removeToken).toHaveBeenCalled();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/enter');
  });
});
