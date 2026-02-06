import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { UtilsService } from '../services/utils.service';

@Injectable()
export class AuthInterceptorInterceptor implements HttpInterceptor {
  private servicioLoginUrl: string = "login";
  constructor(
    private _utilService: UtilsService
  ) {}

   intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    if (request.headers.has('Skip-Auth')) {
      const cleanReq = request.clone({
        headers: request.headers.delete('Skip-Auth'),
      });
      return next.handle(cleanReq);
    }
    if (!request.url.includes(this.servicioLoginUrl)) {
      const token = this._utilService.getLS('TOKEN_EXTRACTOS');
      if (
        token?.trim() &&
        !request.url.includes(this.servicioLoginUrl) &&
        !request.url.includes('restCas')
      ) {
        const reqModificado = request.clone({
          headers: request.headers.set('x-access-token', token.trim()),
        });
        return next.handle(reqModificado);
      }
    }

    return next.handle(request);
  }
}
