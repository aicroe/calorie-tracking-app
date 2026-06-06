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

import { apiBaseUrlInterceptor } from './api-base-url-interceptor';
import { environment } from '../../../environments/environment';

const API_BASE_URL = environment.apiBaseUrl;

@Injectable()
class TestService {
  #http = inject(HttpClient);

  get = (url: string) => this.#http.get(url);
}

describe('apiBaseUrlInterceptor', () => {
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TestService,
        provideHttpClient(withInterceptors([apiBaseUrlInterceptor])),
        provideHttpClientTesting(),
      ],
    });

    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should append the base-url to api requests', () => {
    const service = TestBed.inject(TestService);

    service.get('/api/config').subscribe();

    httpTesting.expectOne(`${API_BASE_URL}/api/config`);
  });

  it('should not append the base-url to non-api requests', () => {
    const service = TestBed.inject(TestService);

    service.get('/assets/img.png').subscribe();

    httpTesting.expectOne(`/assets/img.png`);
  });
});
