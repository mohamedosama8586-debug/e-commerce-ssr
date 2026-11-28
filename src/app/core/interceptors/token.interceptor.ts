import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

// The API expects the token in a header called "token", not Authorization.
export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).getStoredToken();
  if (token) {
    req = req.clone({ setHeaders: { token } });
  }
  return next(req);
};
