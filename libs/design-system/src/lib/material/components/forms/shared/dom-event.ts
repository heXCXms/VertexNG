export function stopUiEvent(event: Event | null | undefined): void {
  event?.preventDefault();
  event?.stopPropagation();
}
