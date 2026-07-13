import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';
import { A11yModule } from '@angular/cdk/a11y';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'ui-file-upload-preview-dialog',
  standalone: true,
  imports: [UiIconComponent, A11yModule],
  templateUrl: './ui-file-upload-preview-dialog.component.html',
  styleUrl: './ui-file-upload-preview-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiFileUploadPreviewDialogComponent {
  imageName = input.required<string>();
  image = input<boolean>(false);
  imageUrl = input<string>('');
  trustedUrl = input<SafeResourceUrl | string>('');

  close = output<void>();
}
