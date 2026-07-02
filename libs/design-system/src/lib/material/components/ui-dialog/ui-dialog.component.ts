import { Component, input, output, model, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

export type DialogPosition = 'center' | 'top' | 'bottom' | 'left' | 'right' | 'topleft' | 'topright' | 'bottomleft' | 'bottomright';
export type DialogSeverity = 'success' | 'info' | 'warn' | 'danger' | 'help' | 'primary' | 'secondary' | 'contrast' | null | undefined;

@Component({
  selector: 'ui-dialog',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatProgressSpinnerModule],
  templateUrl: './ui-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-dialog.component.scss'
})
export class UiDialogComponent {
  header = input<string>('');
  modal = input<boolean>(true);
  draggable = input<boolean>(false);
  resizable = input<boolean>(false);
  closable = input<boolean>(true);
  closeOnEscape = input<boolean>(true);
  dismissableMask = input<boolean>(false);
  maximizable = input<boolean>(false);
  width = input<string>('50vw');
  height = input<string>('auto');
  breakpoints = input<any>({ '960px': '75vw', '640px': '95vw' });
  position = input<DialogPosition>('center');
  contentStyle = input<any>({});
  styleClass = input<string>('');

  showFooter = input<boolean>(true);
  showHeaderTemplate = input<boolean>(false);
  hasCustomFooter = input<boolean>(false);
  showCancelButton = input<boolean>(true);
  showConfirmButton = input<boolean>(true);
  cancelLabel = input<string>('Cancel');
  confirmLabel = input<string>('Confirm');
  cancelIcon = input<string>('pi pi-times');
  confirmIcon = input<string>('pi pi-check');
  confirmSeverity = input<DialogSeverity>('primary');
  confirmLoading = input<boolean>(false);

  visible = model<boolean>(false);

  onShow = output<void>();
  onHide = output<void>();
  confirm = output<void>();
  cancel = output<void>();

  dialogStyle = computed(() => ({ width: this.width(), height: this.height() }));

  onHideDialog(): void {
    this.visible.set(false);
    this.onHide.emit();
  }

  onConfirmClick(): void {
    this.confirm.emit();
  }

  onCancel(): void {
    this.visible.set(false);
    this.cancel.emit();
  }
}
