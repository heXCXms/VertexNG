import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import type { UiFileUploadItem, UiFileUploadItemView } from './ui-file-upload.component';
import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';

@Component({
  selector: 'ui-file-upload-item',
  standalone: true,
  imports: [MatProgressBarModule, UiIconComponent],
  templateUrl: './ui-file-upload-item.component.html',
  styleUrl: './ui-file-upload-item.component.scss',
  host: {
    class: 'uf-item',
    '[class.uf-item--profile]': 'profileMode()'
  },
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiFileUploadItemComponent {
  fileView = input.required<UiFileUploadItemView>();
  selected = input<boolean>(false);
  profileMode = input<boolean>(false);
  locked = input<boolean>(false);
  editableImages = input<boolean>(true);
  showUploadButton = input<boolean>(true);

  preview = output<UiFileUploadItem>();
  edit = output<{ fileId: string; event: Event }>();
  upload = output<string>();
  undo = output<string>();
  remove = output<string>();
  retry = output<string>();

  protected readonly file = computed(() => this.fileView().file);
  protected readonly cardClasses = computed(() => {
    const file = this.file();
    return [
      'uf-f',
      file.image ? 'is-image' : 'is-file',
      this.selected() ? 'is-selected' : '',
      file.status === 'uploading' ? 'is-uploading' : '',
      file.status === 'completed' ? 'is-complete' : '',
      file.status === 'error' ? 'is-error' : ''
    ].filter(Boolean).join(' ');
  });
  protected readonly isPreviewable = computed(() => this.fileView().previewable);
  protected readonly stateLabel = computed(() => {
    const file = this.file();
    return file.status === 'completed' ? `Undo upload for ${file.name}` : this.fileView().statusTitle;
  });

  protected previewFile(event: Event): void {
    event.stopPropagation();
    this.preview.emit(this.file());
  }

  protected editFile(event: Event): void {
    event.stopPropagation();
    this.edit.emit({ fileId: this.file().id, event });
  }

  protected uploadFile(event: Event): void {
    event.stopPropagation();
    this.upload.emit(this.file().id);
  }

  protected undoUpload(event: Event): void {
    event.stopPropagation();
    this.undo.emit(this.file().id);
  }

  protected removeFile(event: Event): void {
    event.stopPropagation();
    this.remove.emit(this.file().id);
  }

  protected retryUpload(event: Event): void {
    event.stopPropagation();
    this.retry.emit(this.file().id);
  }
}
