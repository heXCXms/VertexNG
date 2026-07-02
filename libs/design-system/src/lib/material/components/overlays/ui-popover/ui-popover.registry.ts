import { UiPopoverComponent } from "@angular-signal-form-design-system/design-system/material/overlays/ui-popover/ui-popover.component";

export class PopoverRegistry {
  private static instance: PopoverRegistry;
  private popovers = new Set<UiPopoverComponent>();

  static getInstance(): PopoverRegistry {
    return (this.instance ??= new PopoverRegistry());
  }

  register(popover: UiPopoverComponent): void {
    this.popovers.add(popover);
  }

  unregister(popover: UiPopoverComponent): void {
    this.popovers.delete(popover);
  }

  closeAllExcept(popover: UiPopoverComponent): void {
    this.popovers.forEach((p) => p !== popover && p.isOpen() && p.hide());
  }

  closeAll(): void {
    this.popovers.forEach((p) => p.isOpen() && p.hide());
  }

  getOpenCount(): number {
    return [...this.popovers].filter((p) => p.isOpen()).length;
  }
}
