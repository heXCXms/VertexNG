import { Directive, HostBinding, effect, input, inject } from '@angular/core';
import { MatInput } from '@angular/material/input';

@Directive({
  selector: 'input[uiMaterialInputErrorState], textarea[uiMaterialInputErrorState]',
  standalone: true
})
export class UiMaterialInputErrorStateDirective {
  readonly uiMaterialInputErrorState = input<boolean>(false);

  private readonly matInput = inject(MatInput);

  @HostBinding('attr.aria-invalid')
  protected get ariaInvalid(): 'true' | null {
    return this.uiMaterialInputErrorState() ? 'true' : null;
  }

  constructor() {
    effect(() => {
      this.matInput.errorState = this.uiMaterialInputErrorState();
      this.matInput.stateChanges.next();
    });
  }
}
