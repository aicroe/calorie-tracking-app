import { Mocked } from 'vitest';
import { inject, Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';

import { authInterceptor } from './auth-interceptor';
import { AuthService } from '../auth-service';

@Injectable()
class TestService {
  #http = inject(HttpClient);

  get = (url: string) => this.#http.get(url);
}

describe('authInterceptor', () => {
  let authService: Mocked<AuthService>;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    authService = {
      getToken: vi.fn(),
    } as unknown as Mocked<AuthService>;

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: authService },
        TestService,
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });

    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should set the authorization to api requests', () => {
    const token = 'xyz';
    authService.getToken.mockReturnValue(token);
    const service = TestBed.inject(TestService);

    service.get('/api/config').subscribe();

    const req = httpTesting.expectOne('/api/config');

    expect(req.request.headers.get('Authorization')).toEqual(
      `Bearer ${token}`,
    );
  });

  it('should not set the authorization if there is no token', () => {
    const token = null;
    authService.getToken.mockReturnValue(token);
    const service = TestBed.inject(TestService);

    service.get('/api/config').subscribe();

    const req = httpTesting.expectOne('/api/config');

    expect(req.request.headers.get('Authorization')).toEqual(null);
  });

  it('should not set the authorization if it is a non-api request', () => {
    const token = null;
    authService.getToken.mockReturnValue(token);
    const service = TestBed.inject(TestService);

    service.get('/assets/img.png').subscribe();

    const req = httpTesting.expectOne('/assets/img.png');

    expect(req.request.headers.get('Authorization')).toEqual(null);
  });
});
