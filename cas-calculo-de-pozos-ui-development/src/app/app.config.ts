import {Injectable} from "@angular/core";
import {HttpClient} from "@angular/common/http";
// import {environment} from './../environments/environment';

@Injectable()
export class AppConfig {
  // private config: any = environment;
  private config: any = null;
  private env: any = null;

  constructor(private http: HttpClient) {
  }

  /**
   * Use to get the data found in the second file (config file)
   */
    public getConfig(key: any) {//2 4 ultimo 3
    return this.config[key];
  }

  /**
   * Use to get the data found in the first file (env file)
   */
  public getEnv(key: any) {
    return this.env[key];
  }

  // public load(): void {
  //   this.config = environment;
  // }
  /**
   * This method:
   *   a) Loads "env.json" to get the current working environment (e.g.: 'production', 'development')
   *   b) Loads "config.[env].json" to get all env's variables (e.g.: 'config.development.json')
   */
  load() {
    return new Promise<void>((resolve, reject) => {
      const ENV_VERSION = '2025-12-23';
      this.http.get(`assets/env/env.json?v=${ENV_VERSION}`).subscribe({
        next: (envResponse: any) => {
          this.env = envResponse;

          const configPath = `assets/env/env.${envResponse.env}.json?v=${ENV_VERSION}`;

          this.http.get(configPath).subscribe({
            next: (configResponse: any) => {
              this.config = configResponse;
              resolve();
            },
            error: (err) => {
              resolve();
            }
          });
        },
        error: (err) => {
          resolve();
        }
      });
    });
  }
}
