import { Component } from '@angular/core';
import {AppConfig} from "./app.config";
import packageJson from '../../package.json';
import { now } from 'moment';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'cas_extractos_digitales';
  version = ''
  enviroment = ''
  anio: number = new Date().getFullYear();

  constructor(private _appConfig: AppConfig) {
    this.enviroment = this._appConfig.getConfig('enviroment')
    this.version = packageJson.version
  }
}
