import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { UiDialogComponent, DialogSeverity } from '../ui-dialog/ui-dialog.component';

@Component({
  selector: 'ui-confirm',
  standalone: true,
  imports: [UiDialogComponent],
  templateUrl: './ui-confirm.component.html',
  styleUrl: './ui-confirm.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiConfirmComponent {
  visible = model(false);
  title = input('Confirm action');
  message = input('Are you sure you want to continue?');
  confirmLabel = input('Confirm');
  cancelLabel = input('Cancel');
  severity = input<DialogSeverity>('danger');
  loading = input(false);
  dismissableMask = input(false);
  width = input('min(28rem, 94vw)');
  confirm = output<void>();
  cancel = output<void>();
}
