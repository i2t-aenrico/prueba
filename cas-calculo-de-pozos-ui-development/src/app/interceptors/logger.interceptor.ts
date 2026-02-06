import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor, HttpResponse
} from '@angular/common/http';
import {Observable, tap} from 'rxjs';
import {AppConfig} from "../app.config";

@Injectable()
export class LoggerInterceptor implements HttpInterceptor {
  active = false;

  constructor(private appConfig: AppConfig) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const basename = request.url;
    const params = request.body;
    const start = performance.now();
    let end = basename.split('/').pop()?.search('json');

    if (end && end < 0) {
      this.active = this.appConfig.getConfig('logger_interceptor');
    }

    if (!this.active) {
      return next.handle(request);
    }

    console.debug('%c REST call: ', 'background: #000; color: #fff', basename, params);

    return next.handle(request).pipe(
      tap((event: HttpEvent<any>) => {
        if (event instanceof HttpResponse) {
          const end = performance.now();
          const data: any = event.body;

          console.debug('%c REST time: ', 'background: #000; color: #1e90ff', basename, 'tiempo: ', end - start, 'ms');
          console.debug('%c REST response: ', 'background: #000; color: #ff0', basename, data);
        }
      })
    );
  }
}
