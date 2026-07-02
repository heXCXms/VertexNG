import { Directive, input } from '@angular/core';

@Directive()
export abstract class BaseControlComponent {
  readonly loading = input(false);

  ngOnDestroy(): void {}
}
