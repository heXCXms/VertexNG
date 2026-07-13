import { Directive, HostBinding, effect, inject, input } from '@angular/core';
import { MatSelect } from '@angular/material/select';

@Directive({
  selector: 'mat-select[uiMaterialSelectErrorState]',
  standalone: true
})
export class UiMaterialSelectErrorStateDirective {
  readonly uiMaterialSelectErrorState = input<boolean>(false);

  private readonly matSelect = inject(MatSelect);

  @HostBinding('attr.aria-invalid')
  protected get ariaInvalid(): 'true' | null {
    return this.uiMaterialSelectErrorState() ? 'true' : null;
  }

  constructor() {
    effect(() => {
      this.matSelect.errorState = this.uiMaterialSelectErrorState();
      this.matSelect.stateChanges.next();
    });
  }
}
