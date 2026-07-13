import { ElementRef, Injector, afterNextRender } from '@angular/core';
import { MatSelect } from '@angular/material/select';

export function focusSelectFilterInput(
  input: () => ElementRef<HTMLInputElement> | undefined,
  enabled: boolean,
  injector: Injector
): void {
  if (!enabled) {
    return;
  }

  const focus = (): void => {
    const nativeInput = input()?.nativeElement;
    if (!nativeInput) {
      return;
    }

    nativeInput.focus({ preventScroll: true });
    nativeInput.select();
  };

  focus();
  afterNextRender(focus, { injector });
}

export function handleSelectFilterKeydown(event: KeyboardEvent, select: MatSelect | undefined): void {
  event.stopPropagation();
  if (event.key !== 'Escape') {
    return;
  }

  event.preventDefault();
  select?.close();
  select?.focus();
}
