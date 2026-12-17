import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/shell';

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
