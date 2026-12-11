import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-not-found-page',
  template: '<h2>Page not found</h2>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundPage {}
