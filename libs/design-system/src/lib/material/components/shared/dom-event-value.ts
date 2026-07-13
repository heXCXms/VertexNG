function uiEventElement<T extends Element>(event: Event, constructorRef: { new (...args: never[]): T }): T | null {
  if (event.currentTarget instanceof constructorRef) {
    return event.currentTarget;
  }

  return event.composedPath().find((candidate): candidate is T => candidate instanceof constructorRef) ?? null;
}

export function uiInputElement(event: Event): HTMLInputElement | null {
  return uiEventElement(event, HTMLInputElement);
}

export function uiInputValue(event: Event): string {
  return uiInputElement(event)?.value ?? '';
}

export function uiTextareaElement(event: Event): HTMLTextAreaElement | null {
  return uiEventElement(event, HTMLTextAreaElement);
}

export function uiTextareaValue(event: Event): string {
  return uiTextareaElement(event)?.value ?? '';
}

export function uiSelectValue(event: Event): string {
  return uiEventElement(event, HTMLSelectElement)?.value ?? '';
}

export function uiCheckboxChecked(event: Event): boolean {
  return uiInputElement(event)?.checked ?? false;
}

export function uiImageElement(event: Event): HTMLImageElement | null {
  return uiEventElement(event, HTMLImageElement);
}
