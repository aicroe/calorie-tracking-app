import { vi, type Mocked } from 'vitest';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideRouter } from '@angular/router';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AuthService } from '../auth-service';
import { unauthGuard } from './unauth-guard';

@Component({ selector: 'app-enter-test', template: '<h1>Enter</h1>' })
class EnterTest {}

@Component({
  selector: 'app-food-entries-test',
  template: '<h1>Food Entries</h1>',
})
class FoodEntriesTest {}

describe('unauthGuard', () => {
  let authService: Mocked<AuthService>;

  async function setup({ isLoggedIn }: { isLoggedIn: boolean }) {
    authService = {
      isLoggedIn: vi.fn().mockReturnValue(isLoggedIn),
    } as unknown as Mocked<AuthService>;

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: authService },
        provideRouter([
          {
            path: 'enter',
            component: EnterTest,
            canActivate: [unauthGuard],
          },
          { path: 'food-entries', component: FoodEntriesTest },
        ]),
      ],
    });

    return await RouterTestingHarness.create();
  }

  it('should check the user is not logged-in', async () => {
    const harness = await setup({ isLoggedIn: false });

    await harness.navigateByUrl('/enter', EnterTest);

    expect(harness.routeNativeElement?.textContent).toContain(
      'Enter',
    );
  });

  it('should redirect to food-entries when user is logged-in', async () => {
    const harness = await setup({ isLoggedIn: true });

    await harness.navigateByUrl('/enter', FoodEntriesTest);

    expect(harness.routeNativeElement?.textContent).toContain(
      'Food Entries',
    );
  });
});
