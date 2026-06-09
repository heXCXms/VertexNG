import { Component, input, output, model, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';

export type DialogPosition = 'center' | 'top' | 'bottom' | 'left' | 'right' | 'topleft' | 'topright' | 'bottomleft' | 'bottomright';
export type DialogSeverity = 'success' | 'info' | 'warn' | 'danger' | 'help' | 'primary' | 'secondary' | 'contrast' | null | undefined;

@Component({
  selector: 'ui-dialog',
  standalone: true,
  imports: [CommonModule, DialogModule, ButtonModule],
  template: `
    <p-dialog
      [(visible)]="visible"
      [header]="header()"
      [modal]="modal()"
      [draggable]="draggable()"
      [resizable]="resizable()"
      [closable]="closable()"
      [closeOnEscape]="closeOnEscape()"
      [dismissableMask]="dismissableMask()"
      [maximizable]="maximizable()"
      [style]="dialogStyle()"
      [breakpoints]="breakpoints()"
      [position]="position()"
      [contentStyle]="contentStyle()"
      [styleClass]="styleClass()"
      (onShow)="onShow.emit()"
      (onHide)="onHideDialog()"
    >
      @if (showHeaderTemplate()) {
        <ng-template pTemplate="header">
          <ng-content select="[dialog-header]" />
        </ng-template>
      }

      <ng-content />

      @if (showFooter()) {
        <ng-template pTemplate="footer">
          <ng-content select="[dialog-footer]" />
          @if (!hasCustomFooter()) {
            <div class="dialog-footer-buttons">
              @if (showCancelButton()) {
                <p-button
                  [label]="cancelLabel()"
                  [icon]="cancelIcon()"
                  severity="secondary"
                  [outlined]="true"
                  (onClick)="onCancel()"
                />
              }
              @if (showConfirmButton()) {
                <p-button
                  [label]="confirmLabel()"
                  [icon]="confirmIcon()"
                  [severity]="confirmSeverity()"
                  [loading]="confirmLoading()"
                  (onClick)="onConfirmClick()"
                />
              }
            </div>
          }
        </ng-template>
      }
    </p-dialog>
  `,
  styles: [`
    .dialog-footer-buttons {
      display: flex;
      gap: 0.5rem;
      justify-content: flex-end;
    }
  `]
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
