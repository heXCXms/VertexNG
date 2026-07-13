import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';
import { DOCUMENT } from '@angular/common';
import { Overlay, OverlayModule, OverlayRef } from '@angular/cdk/overlay';
import { PortalModule, TemplatePortal } from '@angular/cdk/portal';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  TemplateRef,
  ViewContainerRef,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  viewChild
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Field, FieldState, ValidationError } from '@angular/forms/signals';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Observable, isObservable } from 'rxjs';
import { createUiId } from '@vertexng/design-system-types';
import { UIDocumentHttp } from '@vertexng/design-system-types';
import { UiOverlayEnvironment } from '../../shared/overlay-environment';
import { uiInputElement } from '../../shared/dom-event-value';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';
import { UiFileUploadImageEditorComponent } from './ui-file-upload-image-editor.component';
import { UiFileUploadItemComponent } from './ui-file-upload-item.component';
import { UiFileUploadPreviewDialogComponent } from './ui-file-upload-preview-dialog.component';
import { UiFileCaptureFacingMode, UiFileUploadCaptureDialogComponent } from './ui-file-upload-capture-dialog.component';
import {
  UiFileUploadCropBox,
  UiFileUploadCropMode,
  UiFileUploadImageEditDraft,
  UiFileUploadImageFilter
} from './ui-file-upload-image-editor.types';
import { uiFileExtension, uiFileIsImage, uiFileIsPreviewable } from './ui-file-upload-file-kind';

export type {
  UiFileUploadCropBox,
  UiFileUploadCropMode,
  UiFileUploadEditorTool,
  UiFileUploadImageEditDraft,
  UiFileUploadImageFilter
} from './ui-file-upload-image-editor.types';

export type UiFileUploadStatus = 'queued' | 'uploading' | 'completed' | 'error';
export type UiFileUploadView = 'list' | 'grid';
export type UiFileUploadPreviewShape = 'rounded' | 'circle';

export interface UiFileUploadItem extends UIDocumentHttp {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  lastModified: number;
  objectUrl: string;
  sourceUrl: string;
  base64: string;
  uploadedUrl: string;
  progress: number;
  status: UiFileUploadStatus;
  message: string;
  image: boolean;
  rotation: number;
  flipX: boolean;
  flipY: boolean;
  crop: UiFileUploadCropMode;
  cropX: number;
  cropY: number;
  cropWidth: number;
  cropHeight: number;
  brightness?: number;
  contrast?: number;
  saturation?: number;
  filter?: UiFileUploadImageFilter;
}

export interface UiFileUploadRejection {
  name: string;
  size: number;
  type: string;
  reason: 'accept' | 'maxFileSize' | 'maxFiles';
  message: string;
}

export interface UiFileUploadProgressEvent {
  file: UiFileUploadItem;
  progress: number;
}

export interface UiFileUploadContext {
  setProgress: (fileId: string, progress: number) => void;
  complete: (fileId: string, result?: string | UIDocumentHttp) => void;
  fail: (fileId: string, message: string) => void;
  uploadPath: string;
  signal: AbortSignal;
}

export type UiFileUploadUploaderResult = void | Promise<void> | Observable<unknown>;
export type UiFileUploadUploader = (
  files: readonly UiFileUploadItem[],
  context: UiFileUploadContext
) => UiFileUploadUploaderResult;

export interface UiFileUploadDeleteContext {
  deletePath: string;
  uploadPath: string;
}

export type UiFileUploadDeleter = (
  document: UiFileUploadItem,
  context: UiFileUploadDeleteContext
) => UiFileUploadUploaderResult;

export interface UiFileUploadItemView {
  file: UiFileUploadItem;
  sizeLabel: string;
  previewable: boolean;
  statusTitle: string;
  statusHint: string;
}

@Component({
  selector: 'ui-file-upload',
  standalone: true,
  imports: [UiIconComponent, OverlayModule, PortalModule, UiFileUploadCaptureDialogComponent, UiFileUploadImageEditorComponent, UiFileUploadItemComponent, UiFileUploadPreviewDialogComponent],
  templateUrl: './ui-file-upload.component.html',
  host: {
    '[class.ui-file-upload-host--profile]': 'profileMode()',
    '[class.ui-file-upload-host--has-files]': 'hasFiles()'
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-file-upload.component.scss'
})
export class UiFileUploadComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly overlayEnvironment = inject(UiOverlayEnvironment);
  private readonly overlay = inject(Overlay);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('fileInput');
  private readonly fileOverlayTemplate = viewChild<TemplateRef<unknown>>('fileOverlay');
  private readonly trackedObjectUrls = new Map<string, string>();
  private readonly uploadControllers = new Set<AbortController>();
  private fileOverlayRef: OverlayRef | null = null;
  private fileOverlayPortal: TemplatePortal<unknown> | null = null;
  private readonly fallbackInputId = createUiId('ui-file-upload');
  private editorReturnElement: HTMLElement | null = null;
  private captureReturnElement: HTMLElement | null = null;

  readonly value = model<UiFileUploadItem[]>([]);

  control = input<Field<UiFileUploadItem[]> | null>(null);
  label = input<string>('Upload files');
  description = input<string>('Drag files here or browse from your device.');
  browseLabel = input<string>('Browse files');
  uploadLabel = input<string>('Upload');
  accept = input<string>('');
  multiple = input<boolean>(true);
  maxFiles = input<number>(10);
  maxFileSize = input<number>(10 * 1024 * 1024);
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  invalid = input<boolean>(false);
  touched = input<boolean>(false);
  dirty = input<boolean>(false);
  errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  requiredMessage = input<string>('Select at least one file');
  hint = input<string>('');
  inputId = input<string>('');
  view = input<UiFileUploadView>('list');
  showUploadButton = input<boolean>(true);
  showClearButton = input<boolean>(true);
  generateBase64 = input<boolean>(false);
  editableImages = input<boolean>(true);
  previewShape = input<UiFileUploadPreviewShape>('rounded');
  emptyMessage = input<string>('No files selected');
  uploader = input<UiFileUploadUploader | null>(null);
  deleter = input<UiFileUploadDeleter | null>(null);
  documents = input<readonly UIDocumentHttp[]>([]);
  autoUpload = input<boolean>(false);
  uploadPath = input<string>('');
  deletePath = input<string>('');
  showCapture = input<boolean>(true);
  captureLabel = input<string>('Capture');
  captureFacingMode = input<UiFileCaptureFacingMode>('environment');
  captureFileName = input<string>('camera-capture.jpg');
  allowHeic = input<boolean>(true);
  styleClass = input<string>('');

  filesSelected = output<UiFileUploadItem[]>();
  filesRejected = output<UiFileUploadRejection[]>();
  fileRemoved = output<UiFileUploadItem>();
  cleared = output<void>();
  uploadStart = output<UiFileUploadItem[]>();
  uploadProgress = output<UiFileUploadProgressEvent>();
  uploadComplete = output<UiFileUploadItem>();
  uploadError = output<UiFileUploadItem>();
  uploadCancelled = output<UiFileUploadItem[]>();
  fileEdited = output<UiFileUploadItem>();
  captureOpened = output<void>();
  captureSaved = output<UiFileUploadItem>();
  deleteStart = output<UiFileUploadItem>();
  deleteComplete = output<UiFileUploadItem>();
  deleteError = output<UiFileUploadItem>();

  protected readonly rejectedFiles = signal<UiFileUploadRejection[]>([]);
  protected readonly selectedEditId = signal<string>('');
  protected readonly selectedPreviewId = signal<string>('');
  protected readonly editorOpen = signal<boolean>(false);
  protected readonly previewOpen = signal<boolean>(false);
  protected readonly captureOpen = signal<boolean>(false);

  protected readonly field = computed<FieldState<UiFileUploadItem[]> | null>(() => {
    const control = this.control();
    return control ? control() : null;
  });
  protected readonly selectedFiles = computed(() => this.field()?.value() ?? this.value());
  protected readonly resolvedInputId = computed(() => this.inputId() || this.fallbackInputId);
  protected readonly isDisabled = computed(() => this.field()?.disabled() || this.disabled());
  protected readonly isReadonly = computed(() => this.field()?.readonly() || this.readonly());
  protected readonly isLocked = computed(() => this.isDisabled() || this.isReadonly());
  protected readonly hasFiles = computed(() => this.selectedFiles().length > 0);
  protected readonly canAddFiles = computed(() => !this.isDisabled() && !this.isReadonly());
  protected readonly canUpload = computed(() =>
    this.canAddFiles() && this.selectedFiles().some(file => file.status === 'queued' || file.status === 'error')
  );
  protected readonly uploadingCount = computed(() => this.selectedFiles().filter(file => file.status === 'uploading').length);
  protected readonly completedCount = computed(() => this.selectedFiles().filter(file => file.status === 'completed').length);
  protected readonly sortedFiles = computed(() => [...this.selectedFiles()].sort((a, b) => Number(b.image) - Number(a.image)));
  protected readonly remainingPreviewCount = computed(() => Math.max(0, this.sortedFiles().length - 6));
  protected readonly previewFileViews = computed<UiFileUploadItemView[]>(() =>
    this.sortedFiles().slice(0, 6).map(file => ({
      file,
      sizeLabel: this.formatFileSize(file.size),
      previewable: this.isPreviewable(file),
      statusTitle: this.fileStatusTitle(file),
      statusHint: this.fileStatusHint(file)
    }))
  );
  protected readonly profileMode = computed(() => this.previewShape() === 'circle');
  protected readonly selectedImage = computed(() => {
    const selectedId = this.selectedEditId();
    return this.selectedFiles().find(file => file.id === selectedId && file.image) ?? this.selectedFiles().find(file => file.image) ?? null;
  });
  protected readonly selectedPreview = computed(() => {
    const selectedId = this.selectedPreviewId();
    return this.selectedFiles().find(file => file.id === selectedId && this.isPreviewable(file)) ?? null;
  });
  protected readonly trustedPreviewUrl = computed<SafeResourceUrl | string>(() => {
    const preview = this.selectedPreview();
    const previewUrl = preview?.type === 'application/pdf' ? `${preview.objectUrl}#toolbar=0&navpanes=0&scrollbar=0` : preview?.objectUrl;
    return previewUrl ? this.sanitizer.bypassSecurityTrustResourceUrl(previewUrl) : '';
  });
  protected readonly showImageEditor = computed(() => this.editorOpen() && this.editableImages() && !!this.selectedImage() && !this.isReadonly());
  protected readonly showPreviewDialog = computed(() => this.previewOpen() && !!this.selectedPreview());
  protected readonly showErrors = computed(() => {
    const field = this.field();
    return field ? shouldShowErrors(field) || this.rejectedFiles().length > 0 : this.invalid() && (this.dirty() || this.touched()) || this.rejectedFiles().length > 0;
  });
  protected readonly hintId = computed(() => this.hint() && !this.profileMode() ? `${this.resolvedInputId()}-hint` : null);
  protected readonly errorId = computed(() => this.showErrors() ? `${this.resolvedInputId()}-error` : null);
  protected readonly dropzoneDescriptionId = computed(() => this.description() && !this.profileMode() ? `${this.resolvedInputId()}-description` : null);
  protected readonly dropzoneDescribedBy = computed(() => [this.dropzoneDescriptionId(), this.hintId(), this.errorId()].filter(Boolean).join(' ') || null);
  protected readonly errorMessage = computed(() => this.rejectionMessage() || this.fieldMessage());
  protected readonly editorTitleId = computed(() => `${this.resolvedInputId()}-editor-title`);
  protected readonly editorInitialCropMode = computed<UiFileUploadCropMode>(() => {
    const file = this.selectedImage();
    return file?.crop && file.crop !== 'original' ? file.crop : 'free';
  });
  protected readonly editorInitialCropBox = computed<UiFileUploadCropBox>(() => {
    const file = this.selectedImage();
    return file?.crop && file.crop !== 'original' ? this.itemCropBox(file) : this.centeredFreeCrop();
  });
  protected readonly wrapperClasses = computed(() => [
    'ui-file-upload',
    'uf',
    `uf--${this.view()}`,
    `uf--preview-${this.previewShape()}`,
    `ui-file-upload--${this.view()}`,
    this.hasFiles() ? 'has-files' : 'is-empty',
    this.profileMode() ? 'is-profile' : '',
    this.isDisabled() ? 'is-disabled' : '',
    this.isReadonly() ? 'is-readonly' : '',
    this.showErrors() ? 'is-invalid' : '',
    this.styleClass()
  ].filter(Boolean).join(' '));
  protected readonly acceptLabel = computed(() => this.accept() || 'Any file type');
  protected readonly resolvedAccept = computed(() => {
    const accept = this.accept().trim();
    if (!this.allowHeic()) {
      return accept;
    }
    return Array.from(new Set([...accept.split(',').map(value => value.trim()).filter(Boolean), '.heic', '.heif', 'image/heic', 'image/heif'])).join(',');
  });
  protected readonly maxFileSizeLabel = computed(() => this.formatFileSize(this.maxFileSize()));
  protected readonly resolvedBrowseLabel = computed(() =>
    this.profileMode() && this.browseLabel() === 'Browse files' ? 'Browse picture' : this.browseLabel()
  );
  protected readonly listClass = computed(() => `uf-pg uf-pg--${this.view()}`);
  protected readonly selectedImageId = computed(() => this.selectedImage()?.id ?? '');

  constructor() {
    effect(() => this.trackObjectUrls(this.selectedFiles()));
    effect(() => {
      const template = this.fileOverlayTemplate();
      const shouldShowOverlay = this.showPreviewDialog() || this.showImageEditor() || this.captureOpen();

      if (template && shouldShowOverlay) {
        this.attachFileOverlay(template);
      } else {
        this.detachFileOverlay();
      }
    });
    effect(() => {
      const documents = this.documents();
      if (documents.length && !this.selectedFiles().length) {
        this.commitValue(documents.map((document, index) => this.documentToUploadItem(document, index)));
      }
    });
    this.destroyRef.onDestroy(() => {
      this.uploadControllers.forEach(controller => controller.abort());
      this.uploadControllers.clear();
      this.fileOverlayRef?.dispose();
      this.revokeTrackedObjectUrls();
    });
  }

  openFileDialog(): void {
    if (!this.canAddFiles()) {
      return;
    }

    this.fileInput()?.nativeElement.click();
  }

  handleFileInput(event: Event): void {
    const inputElement = uiInputElement(event);
    if (!inputElement) {
      return;
    }

    this.addFiles(Array.from(inputElement.files ?? []));
    inputElement.value = '';
  }

  handleDrop(event: DragEvent): void {
    event.preventDefault();
    if (!this.canAddFiles()) {
      return;
    }

    this.addFiles(Array.from(event.dataTransfer?.files ?? []));
  }

  handleDragOver(event: DragEvent): void {
    if (this.canAddFiles()) {
      event.preventDefault();
    }
  }

  handleDropzoneKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }

    event.preventDefault();
    this.openFileDialog();
  }

  removeFile(fileId: string): void {
    if (this.isLocked()) {
      return;
    }

    const file = this.selectedFiles().find(item => item.id === fileId);
    if (!file) {
      return;
    }

    const deleter = this.deleter();
    if (deleter && (file.uploadedUrl || file.fileUrl || !file.isNotSaved)) {
      this.deleteStart.emit(file);
      try {
        const result = deleter(file, { deletePath: this.deletePath(), uploadPath: this.uploadPath() });
        if (isObservable(result)) {
          result.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            complete: () => this.finishFileRemoval(file, true),
            error: () => this.deleteError.emit(file)
          });
        } else if (this.isPromiseLike(result)) {
          void result.then(() => this.finishFileRemoval(file, true)).catch(() => this.deleteError.emit(file));
        } else {
          this.finishFileRemoval(file, true);
        }
      } catch {
        this.deleteError.emit(file);
      }
      return;
    }

    this.finishFileRemoval(file);
  }

  openCaptureDialog(): void {
    if (!this.canAddFiles()) {
      return;
    }
    this.captureReturnElement = this.overlayEnvironment.captureActiveElement();
    this.captureOpen.set(true);
    this.captureOpened.emit();
  }

  closeCaptureDialog(): void {
    this.captureOpen.set(false);
    this.restoreCaptureFocus();
  }

  saveCapturedFile(file: File, editAfterSave = false): void {
    const previousIds = new Set(this.selectedFiles().map(item => item.id));
    this.addFiles([file]);
    const captured = this.selectedFiles().find(item => !previousIds.has(item.id));
    this.captureOpen.set(false);
    if (!captured) {
      return;
    }
    this.captureSaved.emit(captured);
    if (editAfterSave) {
      this.selectedEditId.set(captured.id);
      this.editorReturnElement = this.captureReturnElement;
      this.captureReturnElement = null;
      this.editorOpen.set(true);
    } else {
      this.restoreCaptureFocus();
    }
  }

  private restoreCaptureFocus(): void {
    const returnElement = this.captureReturnElement;
    this.captureReturnElement = null;
    this.overlayEnvironment.restoreFocus(returnElement);
  }

  private finishFileRemoval(file: UiFileUploadItem, serverDeleted = false): void {
    const fileId = file.id;

    this.commitValue(this.selectedFiles().filter(item => item.id !== fileId));
    this.revokeFileUrls(file);
    this.fileRemoved.emit(file);

    if (this.selectedEditId() === fileId) {
      this.selectedEditId.set('');
    }
    if (this.selectedPreviewId() === fileId) {
      this.selectedPreviewId.set('');
      this.previewOpen.set(false);
    }
    if (serverDeleted) {
      this.deleteComplete.emit(file);
    }
  }

  clearFiles(): void {
    if (this.isLocked()) {
      return;
    }

    this.selectedFiles().forEach(file => this.revokeFileUrls(file));
    this.commitValue([]);
    this.rejectedFiles.set([]);
    this.selectedEditId.set('');
    this.selectedPreviewId.set('');
    this.previewOpen.set(false);
    this.cleared.emit();
  }

  startUpload(fileIds?: readonly string[]): void {
    if (!this.canAddFiles()) {
      return;
    }

    const uploadableFiles = this.selectedFiles().filter(file =>
      (file.status === 'queued' || file.status === 'error') && (!fileIds || fileIds.includes(file.id))
    );

    if (!uploadableFiles.length) {
      return;
    }

    this.patchFiles(uploadableFiles.map(file => file.id), { status: 'uploading', progress: 0, message: 'Uploading' });
    this.uploadStart.emit(uploadableFiles);

    const uploader = this.uploader();
    if (!uploader) {
      uploadableFiles.forEach(file => this.completeUpload(file.id, file.objectUrl));
      return;
    }

    const controller = new AbortController();
    this.uploadControllers.add(controller);
    try {
      this.handleUploaderResult(
        uploader(uploadableFiles, this.createUploadContext(controller.signal)),
        uploadableFiles.map(file => file.id),
        controller
      );
    } catch (error) {
      this.uploadControllers.delete(controller);
      const message = error instanceof Error ? error.message : 'Upload failed';
      uploadableFiles.forEach(file => this.failUpload(file.id, message));
    }
  }

  previewFile(file: UiFileUploadItem): void {
    if (!this.isPreviewable(file)) {
      return;
    }

    this.selectedPreviewId.set(file.id);
    this.previewOpen.set(true);
  }

  closePreview(): void {
    this.previewOpen.set(false);
  }

  undoUpload(fileId: string): void {
    const file = this.selectedFiles().find(item => item.id === fileId);
    if (!file || file.status !== 'completed' || this.isLocked()) {
      return;
    }

    this.updateFile(fileId, { status: 'queued', progress: 0, message: 'Ready', uploadedUrl: '' });
  }

  retryUpload(fileId: string): void {
    this.startUpload([fileId]);
  }

  cancelUploads(): void {
    const uploading = this.selectedFiles().filter(file => file.status === 'uploading');
    if (!uploading.length) return;
    this.uploadControllers.forEach(controller => controller.abort());
    this.uploadControllers.clear();
    this.patchFiles(uploading.map(file => file.id), { status: 'queued', progress: 0, message: 'Upload cancelled' });
    this.uploadCancelled.emit(uploading);
  }

  openImageEditor(fileId: string, event?: Event): void {
    if (this.isLocked()) {
      return;
    }

    const file = this.selectedFiles().find(item => item.id === fileId && item.image);
    if (!file) {
      return;
    }

    this.selectedEditId.set(fileId);
    this.editorReturnElement = this.resolveReturnElement(event);
    this.editorOpen.set(true);
  }

  closeImageEditor(): void {
    this.editorOpen.set(false);
    this.restoreEditorFocus();
  }

  applySelectedEdit(draft: UiFileUploadImageEditDraft): void {
    const file = this.selectedImage();
    if (!file || this.isLocked()) {
      return;
    }

    this.renderImageEdit(file, draft, true);
  }

  private formatFileSize(bytes: number): string {
    if (!Number.isFinite(bytes) || bytes <= 0) {
      return '0 B';
    }

    const units = ['B', 'KB', 'MB', 'GB'];
    let value = bytes;
    let unitIndex = 0;

    while (value >= 1024 && unitIndex < units.length - 1) {
      value /= 1024;
      unitIndex += 1;
    }

    return `${value >= 10 || unitIndex === 0 ? Math.round(value) : value.toFixed(1)} ${units[unitIndex]}`;
  }

  private attachFileOverlay(template: TemplateRef<unknown>): void {
    if (!this.fileOverlayRef) {
      this.fileOverlayRef = this.overlay.create({
        positionStrategy: this.overlay.position().global().top('0').left('0'),
        scrollStrategy: this.overlay.scrollStrategies.block(),
        width: '100vw',
        height: '100vh',
        panelClass: 'ui-file-upload-overlay-pane'
      });
    }

    if (!this.fileOverlayRef.hasAttached()) {
      this.fileOverlayPortal = new TemplatePortal(template, this.viewContainerRef);
      this.fileOverlayRef.attach(this.fileOverlayPortal);
    }
  }

  private detachFileOverlay(): void {
    if (this.fileOverlayRef?.hasAttached()) {
      this.fileOverlayRef.detach();
      this.fileOverlayPortal = null;
    }
  }

  private isPreviewable(file: UiFileUploadItem): boolean {
    return uiFileIsPreviewable(file.name, file.type);
  }

  private fileStatusTitle(file: UiFileUploadItem): string {
    if (file.status === 'completed') {
      return 'Upload complete';
    }
    if (file.status === 'uploading') {
      return `${file.progress}% uploaded`;
    }
    return file.message;
  }

  private fileStatusHint(file: UiFileUploadItem): string {
    if (file.status === 'completed') {
      return 'tap to undo';
    }
    if (file.status === 'uploading') {
      return 'uploading';
    }
    return '';
  }

  private addFiles(files: File[]): void {
    if (!files.length || !this.canAddFiles()) {
      return;
    }

    this.markTouched();
    const availableSlots = this.multiple() ? Math.max(0, this.maxFiles() - this.selectedFiles().length) : 1;
    const acceptedFiles: UiFileUploadItem[] = [];
    const rejectedFiles: UiFileUploadRejection[] = [];

    files.forEach((file, index) => {
      if (acceptedFiles.length >= availableSlots) {
        rejectedFiles.push(this.rejectFile(file, 'maxFiles', `Maximum ${this.multiple() ? this.maxFiles() : 1} file${this.multiple() && this.maxFiles() !== 1 ? 's' : ''} allowed`));
        return;
      }

      const rejection = this.validateFile(file);
      if (rejection) {
        rejectedFiles.push(rejection);
        return;
      }

      acceptedFiles.push(this.createUploadItem(file, index));
    });

    if (rejectedFiles.length) {
      this.rejectedFiles.set(rejectedFiles);
      this.filesRejected.emit(rejectedFiles);
    } else {
      this.rejectedFiles.set([]);
    }

    if (!acceptedFiles.length) {
      return;
    }

    if (!this.multiple()) {
      this.selectedFiles().forEach(file => this.revokeFileUrls(file));
    }

    const nextValue = this.multiple() ? [...this.selectedFiles(), ...acceptedFiles] : acceptedFiles.slice(0, 1);
    this.commitValue(nextValue);
    this.filesSelected.emit(acceptedFiles);
    acceptedFiles.forEach(file => this.readBase64IfNeeded(file));
    if (this.autoUpload()) {
      queueMicrotask(() => this.startUpload(acceptedFiles.map(file => file.id)));
    }
  }

  private validateFile(file: File): UiFileUploadRejection | null {
    if (!this.fileMatchesAccept(file)) {
      return this.rejectFile(file, 'accept', `File type is not allowed. Accepted: ${this.acceptLabel()}`);
    }

    if (file.size > this.maxFileSize()) {
      return this.rejectFile(file, 'maxFileSize', `File is larger than ${this.maxFileSizeLabel()}`);
    }

    return null;
  }

  private rejectFile(file: File, reason: UiFileUploadRejection['reason'], message: string): UiFileUploadRejection {
    return { name: file.name, size: file.size, type: file.type, reason, message };
  }

  private fileMatchesAccept(file: File): boolean {
    const accept = this.accept().trim();
    if (!accept) {
      return true;
    }

    const fileExtension = `.${uiFileExtension(file.name)}`;
    const fileType = file.type.toLowerCase();

    if (this.allowHeic() && (fileExtension === '.heic' || fileExtension === '.heif' || fileType === 'image/heic' || fileType === 'image/heif')) {
      return true;
    }

    return accept.split(',').map(token => token.trim().toLowerCase()).filter(Boolean).some(token => {
      if (token.endsWith('/*')) {
        return fileType.startsWith(token.slice(0, -1));
      }

      if (token.startsWith('.')) {
        return fileExtension === token;
      }

      return fileType === token;
    });
  }

  private createUploadItem(file: File, index: number): UiFileUploadItem {
    const objectUrl = URL.createObjectURL(file);
    const id = `${createUiId('ui-file-upload')}-${index}`;
    const isImage = uiFileIsImage(file.name, file.type);

    return {
      id,
      file,
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified,
      objectUrl,
      sourceUrl: objectUrl,
      base64: '',
      uploadedUrl: '',
      progress: 0,
      status: 'queued',
      message: 'Ready',
      image: isImage,
      rotation: 0,
      flipX: false,
      flipY: false,
      crop: 'original',
      cropX: 0,
      cropY: 0,
      cropWidth: 100,
      cropHeight: 100,
      brightness: 100,
      contrast: 100,
      saturation: 100,
      filter: 'none',
      mimeType: file.type,
      base64String: '',
      metadata: '',
      fileUrl: '',
      originalName: file.name,
      relativePath: this.uploadPath(),
      sizeInBytes: file.size,
      uploadedDate: '',
      isNotSaved: true
    };
  }

  private documentToUploadItem(document: UIDocumentHttp, index: number): UiFileUploadItem {
    const file = new File([], document.originalName || document.name, { type: document.mimeType });
    return {
      ...this.createUploadItem(file, index),
      ...document,
      file,
      name: document.originalName || document.name,
      size: document.sizeInBytes,
      type: document.mimeType,
      objectUrl: document.fileUrl,
      sourceUrl: document.fileUrl,
      base64: document.base64String,
      uploadedUrl: document.fileUrl,
      progress: 100,
      status: 'completed',
      message: 'Uploaded',
      image: uiFileIsImage(document.originalName || document.name, document.mimeType)
    };
  }

  private readBase64IfNeeded(item: UiFileUploadItem): void {
    if (!this.generateBase64()) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = typeof reader.result === 'string' ? reader.result : '';
      this.updateFile(item.id, { base64 });
    };
    reader.onerror = () => this.failUpload(item.id, 'Base64 generation failed');
    reader.readAsDataURL(item.file);
  }

  private renderImageEdit(item: UiFileUploadItem, draft: UiFileUploadImageEditDraft, closeAfterEdit = false): void {
    const image = new Image();

    image.onload = () => {
      const rotation = this.normalizeRotation(draft.rotation);
      const cropBox = this.normalizeCropBox(draft.cropBox);
      const sourceCropBox = this.resolveCropBox(image.naturalWidth, image.naturalHeight, draft.crop, cropBox);
      const rotated = rotation === 90 || rotation === 270;
      const targetWidth = sourceCropBox.width;
      const targetHeight = sourceCropBox.height;
      const canvas = this.document.createElement('canvas');
      canvas.width = rotated ? targetHeight : targetWidth;
      canvas.height = rotated ? targetWidth : targetHeight;

      const context = canvas.getContext('2d');
      if (!context) {
        this.failUpload(item.id, 'Image editor is unavailable');
        return;
      }

      context.translate(canvas.width / 2, canvas.height / 2);
      context.filter = this.resolveCanvasFilter(draft.brightness, draft.contrast, draft.saturation, draft.filter);
      context.rotate((rotation * Math.PI) / 180);
      context.scale(draft.flipX ? -1 : 1, draft.flipY ? -1 : 1);
      context.drawImage(
        image,
        sourceCropBox.x,
        sourceCropBox.y,
        sourceCropBox.width,
        sourceCropBox.height,
        -targetWidth / 2,
        -targetHeight / 2,
        targetWidth,
        targetHeight
      );

      canvas.toBlob(blob => {
        if (!blob) {
          this.failUpload(item.id, 'Image edit failed');
          return;
        }

        const editedFile = new File([blob], item.name, { type: blob.type || item.type, lastModified: Date.now() });
        const nextObjectUrl = URL.createObjectURL(editedFile);
        const base64 = this.generateBase64() ? canvas.toDataURL(blob.type || item.type) : item.base64;
        const nextItem: UiFileUploadItem = {
          ...item,
          file: editedFile,
          size: editedFile.size,
          type: editedFile.type,
          lastModified: editedFile.lastModified,
          objectUrl: nextObjectUrl,
          sourceUrl: nextObjectUrl,
          base64,
          uploadedUrl: '',
          progress: 0,
          status: 'queued',
          message: 'Edited',
          rotation,
          flipX: draft.flipX,
          flipY: draft.flipY,
          crop: draft.crop,
          cropX: cropBox.x,
          cropY: cropBox.y,
          cropWidth: cropBox.width,
          cropHeight: cropBox.height,
          brightness: this.clamp(draft.brightness, 50, 150),
          contrast: this.clamp(draft.contrast, 50, 150),
          saturation: this.clamp(draft.saturation, 0, 180),
          filter: draft.filter
        };

        this.replaceFile({
          ...nextItem,
          rotation: 0,
          flipX: false,
          flipY: false,
          crop: 'free',
          cropX: 0,
          cropY: 0,
          cropWidth: 100,
          cropHeight: 100,
          brightness: 100,
          contrast: 100,
          saturation: 100,
          filter: 'none'
        });
        this.fileEdited.emit(nextItem);
        if (closeAfterEdit) {
          this.closeImageEditor();
        }
      }, item.type || 'image/png');
    };

    image.onerror = () => this.failUpload(item.id, 'Image preview could not be edited');
    image.src = item.sourceUrl;
  }

  private normalizeRotation(rotation: number): number {
    return ((rotation % 360) + 360) % 360;
  }

  private resolveCanvasFilter(brightness: number, contrast: number, saturation: number, filter: UiFileUploadImageFilter): string {
    const base = `brightness(${this.clamp(brightness, 50, 150)}%) contrast(${this.clamp(contrast, 50, 150)}%) saturate(${this.clamp(saturation, 0, 180)}%)`;
    if (filter === 'mono') {
      return `${base} grayscale(1)`;
    }
    if (filter === 'warm') {
      return `${base} sepia(0.18) saturate(1.12)`;
    }
    if (filter === 'cool') {
      return `${base} hue-rotate(12deg) saturate(1.08)`;
    }
    return base;
  }

  private resolveCropBox(width: number, height: number, crop: UiFileUploadCropMode, cropBox: UiFileUploadCropBox): { x: number; y: number; width: number; height: number } {
    if (crop === 'original') {
      return { x: 0, y: 0, width, height };
    }

    const normalizedCropBox = this.normalizeCropBox(cropBox);
    return {
      x: Math.round((normalizedCropBox.x / 100) * width),
      y: Math.round((normalizedCropBox.y / 100) * height),
      width: Math.max(1, Math.round((normalizedCropBox.width / 100) * width)),
      height: Math.max(1, Math.round((normalizedCropBox.height / 100) * height))
    };
  }

  private itemCropBox(file: UiFileUploadItem): UiFileUploadCropBox {
    if (file.crop === 'original') {
      return { x: 0, y: 0, width: 100, height: 100 };
    }

    return this.normalizeCropBox({
      x: file.cropX,
      y: file.cropY,
      width: file.cropWidth,
      height: file.cropHeight
    });
  }

  private centeredFreeCrop(): UiFileUploadCropBox {
    return { x: 9, y: 9, width: 82, height: 82 };
  }

  private normalizeCropBox(box: UiFileUploadCropBox): UiFileUploadCropBox {
    const minSize = 12;
    const width = this.clamp(Number.isFinite(box.width) ? box.width : 100, minSize, 100);
    const height = this.clamp(Number.isFinite(box.height) ? box.height : 100, minSize, 100);

    return {
      x: this.clamp(Number.isFinite(box.x) ? box.x : 0, 0, 100 - width),
      y: this.clamp(Number.isFinite(box.y) ? box.y : 0, 0, 100 - height),
      width,
      height
    };
  }

  private clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
  }

  private resolveReturnElement(event?: Event): HTMLElement | null {
    if (event?.currentTarget instanceof HTMLElement) {
      return event.currentTarget;
    }

    return this.overlayEnvironment.captureActiveElement();
  }

  private restoreEditorFocus(): void {
    const returnElement = this.editorReturnElement;
    this.editorReturnElement = null;

    this.overlayEnvironment.restoreFocus(returnElement);
  }

  private createUploadContext(signal: AbortSignal): UiFileUploadContext {
    return {
      setProgress: (fileId, progress) => this.setUploadProgress(fileId, progress),
      complete: (fileId, result) => this.completeUpload(fileId, result),
      fail: (fileId, message) => this.failUpload(fileId, message),
      uploadPath: this.uploadPath(),
      signal
    };
  }

  private handleUploaderResult(result: UiFileUploadUploaderResult, fileIds: string[], controller: AbortController): void {
    const finish = () => this.uploadControllers.delete(controller);
    if (isObservable(result)) {
      result.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        complete: () => { finish(); if (!controller.signal.aborted) this.completeUploadingFiles(fileIds); },
        error: error => { finish(); if (!controller.signal.aborted) this.failUploadingFiles(fileIds, error instanceof Error ? error.message : 'Upload failed'); }
      });
      return;
    }

    if (this.isPromiseLike(result)) {
      void result
        .then(() => { finish(); if (!controller.signal.aborted) this.completeUploadingFiles(fileIds); })
        .catch(error => { finish(); if (!controller.signal.aborted) this.failUploadingFiles(fileIds, error instanceof Error ? error.message : 'Upload failed'); });
      return;
    }

    finish();
    this.completeUploadingFiles(fileIds);
  }

  private setUploadProgress(fileId: string, progress: number): void {
    const normalizedProgress = Math.max(0, Math.min(100, Math.round(progress)));
    this.updateFile(fileId, { progress: normalizedProgress, status: 'uploading', message: `${normalizedProgress}% uploaded` });
    const file = this.selectedFiles().find(item => item.id === fileId);
    if (file) {
      this.uploadProgress.emit({ file, progress: normalizedProgress });
    }
  }

  private completeUpload(fileId: string, result: string | UIDocumentHttp = ''): void {
    const documentPatch = typeof result === 'string'
      ? { uploadedUrl: result, fileUrl: result }
      : {
          ...result,
          uploadedUrl: result.fileUrl,
          base64: result.base64String,
          size: result.sizeInBytes,
          type: result.mimeType
        };
    this.updateFile(fileId, { ...documentPatch, progress: 100, status: 'completed', message: 'Uploaded', isNotSaved: false });
    const file = this.selectedFiles().find(item => item.id === fileId);
    if (file) {
      this.uploadComplete.emit(file);
    }
  }

  private failUpload(fileId: string, message: string): void {
    this.updateFile(fileId, { status: 'error', message, progress: 0 });
    const file = this.selectedFiles().find(item => item.id === fileId);
    if (file) {
      this.uploadError.emit(file);
    }
  }

  private completeUploadingFiles(fileIds: readonly string[]): void {
    fileIds.forEach(fileId => {
      const file = this.selectedFiles().find(item => item.id === fileId);
      if (file?.status === 'uploading') {
        this.completeUpload(fileId, file.uploadedUrl || file.objectUrl);
      }
    });
  }

  private failUploadingFiles(fileIds: readonly string[], message: string): void {
    fileIds.forEach(fileId => this.failUpload(fileId, message));
  }

  private patchFiles(fileIds: readonly string[], patch: Partial<UiFileUploadItem>): void {
    const fileIdSet = new Set(fileIds);
    this.commitValue(this.selectedFiles().map(file => fileIdSet.has(file.id) ? { ...file, ...patch } : file));
  }

  private updateFile(fileId: string, patch: Partial<UiFileUploadItem>): void {
    this.commitValue(this.selectedFiles().map(file => file.id === fileId ? { ...file, ...patch } : file));
  }

  private replaceFile(nextItem: UiFileUploadItem): void {
    const currentItem = this.selectedFiles().find(file => file.id === nextItem.id);
    if (currentItem && currentItem.objectUrl !== nextItem.objectUrl) {
      URL.revokeObjectURL(currentItem.objectUrl);
      if (currentItem.sourceUrl !== currentItem.objectUrl) {
        URL.revokeObjectURL(currentItem.sourceUrl);
      }
    }

    this.commitValue(this.selectedFiles().map(file => file.id === nextItem.id ? nextItem : file));
  }

  private commitValue(nextValue: UiFileUploadItem[]): void {
    const field = this.field();
    if (field) {
      field.value.set(nextValue);
      field.markAsDirty();
    } else {
      this.value.set(nextValue);
    }
  }

  private markTouched(): void {
    this.field()?.markAsTouched();
  }

  private fieldMessage(): string {
    const field = this.field();
    if (field) {
      return fieldErrorMessage(field, { requiredMessage: this.requiredMessage() });
    }

    const firstError = this.errors()[0];
    if (!this.invalid() || !firstError) {
      return this.invalid() ? this.requiredMessage() : '';
    }

    const maybeMessage = (firstError as { message?: unknown }).message;
    return typeof maybeMessage === 'string' ? maybeMessage : this.requiredMessage();
  }

  private rejectionMessage(): string {
    return this.rejectedFiles().map(file => `${file.name}: ${file.message}`).join(' ');
  }

  private isPromiseLike(value: UiFileUploadUploaderResult): value is Promise<void> {
    return !!value && typeof (value as Promise<void>).then === 'function';
  }

  private trackObjectUrls(files: readonly UiFileUploadItem[]): void {
    const activeIds = new Set<string>();

    files.forEach(file => {
      activeIds.add(file.id);
      this.trackedObjectUrls.set(file.id, file.objectUrl);
      if (file.sourceUrl !== file.objectUrl) {
        this.trackedObjectUrls.set(`${file.id}:source`, file.sourceUrl);
      }
    });

    Array.from(this.trackedObjectUrls.entries()).forEach(([key, objectUrl]) => {
      const fileId = key.split(':')[0];
      if (!activeIds.has(fileId)) {
        URL.revokeObjectURL(objectUrl);
        this.trackedObjectUrls.delete(key);
      }
    });
  }

  private revokeFileUrls(file: UiFileUploadItem): void {
    URL.revokeObjectURL(file.objectUrl);
    if (file.sourceUrl !== file.objectUrl) {
      URL.revokeObjectURL(file.sourceUrl);
    }
    this.trackedObjectUrls.delete(file.id);
    this.trackedObjectUrls.delete(`${file.id}:source`);
  }

  private revokeTrackedObjectUrls(): void {
    this.trackedObjectUrls.forEach(objectUrl => URL.revokeObjectURL(objectUrl));
    this.trackedObjectUrls.clear();
  }
}
