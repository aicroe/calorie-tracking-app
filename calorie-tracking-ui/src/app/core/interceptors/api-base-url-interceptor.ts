import { HttpInterceptorFn } from '@angular/common/http';

import { environment } from '../../../environments/environment';

const API_BASE_URL = environment.apiBaseUrl;

export const apiBaseUrlInterceptor: HttpInterceptorFn = (
  req,
  next,
) => {
  if (req.url.startsWith('/api')) {
    const prefixedReq = req.clone({
      url: `${API_BASE_URL}${req.url}`,
    });
    return next(prefixedReq);
  } else {
    return next(req);
  }
};
