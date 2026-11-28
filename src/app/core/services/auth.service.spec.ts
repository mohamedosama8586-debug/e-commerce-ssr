import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideRouter([])] });
    service = TestBed.inject(AuthService);
  });

  afterEach(() => localStorage.clear());

  it('is signed out when there is no token', () => {
    expect(service.isLoggedIn()).toBeFalse();
  });

  it('follows the token signal', () => {
    service.token.set('some-token');

    expect(service.isLoggedIn()).toBeTrue();
  });

  it('forgets the session on logout', () => {
    localStorage.setItem('token', 'some-token');
    service.token.set('some-token');

    service.logout();

    expect(service.isLoggedIn()).toBeFalse();
    expect(localStorage.getItem('token')).toBeNull();
  });
});
