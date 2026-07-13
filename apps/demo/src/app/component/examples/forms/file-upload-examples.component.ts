import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { disabled, form, FormField, readonly as readonlyField, required, requiredError, validate } from '@angular/forms/signals';
import { finalize, interval, merge, take, tap } from 'rxjs';
import {
  UiFileUploadComponent,
  UiFileUploadContext,
  UiFileUploadDeleter,
  UiFileUploadItem,
  UiFileUploadUploader
} from '@vertexng/design-system/material/forms/ui-file-upload/ui-file-upload.component';
import { DocsPageComponent, DocsPageSection } from '../docs-page/docs-page.component';
import { ExamplePreviewComponent } from '../shared/example-preview.component';
import { ExamplesLayoutComponent } from '../shared/examples-layout.component';
import { UIFileUploadExampleTemplate } from './file-upload-example-preview';

interface FileUploadModel {
  documents: UiFileUploadItem[];
  directUpload: UiFileUploadItem[];
  images: UiFileUploadItem[];
  avatar: UiFileUploadItem[];
  requiredProof: UiFileUploadItem[];
  readonlyFiles: UiFileUploadItem[];
  disabledFiles: UiFileUploadItem[];
}

@Component({
  selector: 'app-file-upload-examples',
  standalone: true,
  imports: [DocsPageComponent, FormField, UiFileUploadComponent, ExamplePreviewComponent, ExamplesLayoutComponent],
  template: `
    <app-docs-page
      kicker="Forms"
      title="File Upload"
      description="FilePond-style upload selection, inline previews, progress, base64, and dialog-based image editing for enterprise forms."
      [sections]="sections"
    >
      <app-examples-layout [columns]="2"
        id="basic"
        kicker="Examples"
        title="Documents"
        description="Multiple files, accept rules, max-size validation, upload progress, selected previews, object URLs, and base64 output."
      >
        <app-example-preview title="Documents" description="Multiple files, accept rules, max-size validation, upload progress, selected previews, object URLs, and base64 output." [htmlCode]="examples.fileUpload1.html" [tsCode]="examples.fileUpload1.ts">
          <div preview>
          <div class="example-preview example-preview--wrap">
            <button class="docs-native-button" type="button" (click)="showValidation()">Show validation</button>
            <span class="docs-status-chip">{{ documentStatus() }}</span>
            <span class="docs-status-chip">Selection: {{ selectionEvent() }}</span>
            <span class="docs-status-chip">Upload: {{ uploadEvent() }}</span>
          </div>
          <ui-file-upload
            [formField]="demoForm.documents"
            [uploader]="uploadHandler"
            [generateBase64]="true"
            accept="image/*,.pdf"
            label="Project Documents"
            description="Drop images or PDFs, or browse from your device."
            hint="Up to 4 files. Each file can be 2 MB."
            requiredMessage="Upload at least one project document"
            [maxFiles]="4"
            [maxFileSize]="2 * 1024 * 1024"
            (filesSelected)="recordSelection('Documents selected', $event)"
            (filesRejected)="selectionEvent.set('Rejected: ' + $event.length)"
            (fileRemoved)="recordSingleFile('Removed', $event)"
            (cleared)="selectionEvent.set('Documents cleared')"
            (uploadStart)="recordSelection('Upload started', $event)"
            (uploadProgress)="uploadEvent.set($event.file.name + ': ' + $event.progress + '%')"
            (uploadComplete)="recordSingleFile('Uploaded', $event)"
            (uploadError)="recordSingleFile('Upload failed', $event)"
          />
          <div class="file-output-grid">
            <span>Object URL: {{ firstDocumentUrl() }}</span>
            <span>Base64: {{ firstDocumentBase64() }}</span>
          </div>

          </div>
        </app-example-preview>
      </app-examples-layout>

      <app-examples-layout [columns]="2"
        id="direct"
        kicker="Examples"
        title="Direct Upload"
        description="Single-file select-and-upload flow with explicit progress, retry-ready status, and a compact selected file row."
      >
        <app-example-preview title="Direct Upload" description="Single-file select-and-upload flow with explicit progress, retry-ready status, and a compact selected file row." [htmlCode]="examples.fileUpload2.html" [tsCode]="examples.fileUpload2.ts">
          <div preview>
          <div class="example-preview example-preview--wrap">
            <span class="docs-status-chip">{{ directUploadStatus() }}</span>
            <span class="docs-status-chip">Upload: {{ uploadEvent() }}</span>
          </div>
          <ui-file-upload
            [formField]="demoForm.directUpload"
            [uploader]="uploadHandler"
            [deleter]="deleteHandler"
            [autoUpload]="true"
            uploadPath="v1/documents/claims"
            deletePath="v1/documents/claims/:id"
            [multiple]="false"
            accept=".pdf,image/*,.heic,.heif"
            label="Direct Claim Attachment"
            description="Select one attachment, then upload it when the record is ready."
            hint="Single file. Upload progress is shown inline."
            [maxFiles]="1"
            [maxFileSize]="2 * 1024 * 1024"
            (filesSelected)="recordSelection('Direct upload selected', $event)"
            (filesRejected)="selectionEvent.set('Direct rejected: ' + $event.length)"
            (fileRemoved)="recordSingleFile('Direct removed', $event)"
            (cleared)="selectionEvent.set('Direct upload cleared')"
            (uploadStart)="recordSelection('Direct upload started', $event)"
            (uploadProgress)="uploadEvent.set($event.file.name + ': ' + $event.progress + '%')"
            (uploadComplete)="recordSingleFile('Direct uploaded', $event)"
            (uploadError)="recordSingleFile('Direct upload failed', $event)"
          />

          </div>
        </app-example-preview>
      </app-examples-layout>

      <app-examples-layout [columns]="2"
        id="images"
        kicker="Examples"
        title="Image Studio"
        description="Image grid previews, modal editing, rotate, visual crop selection, preset ratios, and edited output."
      >
        <app-example-preview title="Image Studio" description="Image grid previews, modal editing, rotate, visual crop selection, preset ratios, and edited output." [htmlCode]="examples.fileUpload3.html" [tsCode]="examples.fileUpload3.ts">
          <div preview>
          <div class="example-preview example-preview--wrap">
            <span class="docs-status-chip">{{ imageStatus() }}</span>
            <span class="docs-status-chip">Edit: {{ editEvent() }}</span>
          </div>
          <ui-file-upload
            [formField]="demoForm.images"
            [uploader]="uploadHandler"
            [generateBase64]="true"
            view="grid"
            accept="image/*"
            label="Product Images"
            description="Drop images, then use the edit action to open the image editor dialog."
            hint="Image edits support rotate, preset ratios, and a draggable crop selector."
            [maxFiles]="6"
            [maxFileSize]="3 * 1024 * 1024"
            (filesSelected)="recordSelection('Images selected', $event)"
            (fileEdited)="recordEdited($event)"
            (uploadProgress)="uploadEvent.set($event.file.name + ': ' + $event.progress + '%')"
            (uploadComplete)="recordSingleFile('Image uploaded', $event)"
          />

          </div>
        </app-example-preview>
      </app-examples-layout>

      <app-examples-layout [columns]="2"
        id="states"
        kicker="Examples"
        title="States"
        description="Single file, required validation, readonly, disabled, empty, and rejection states."
      >
        <div class="example-grid file-states-grid">
          <div class="file-profile-demo">
            <ui-file-upload
              [formField]="demoForm.avatar"
              [multiple]="false"
              [showUploadButton]="false"
              previewShape="circle"
              accept="image/*"
              label="Avatar"
              description="Single image selection without upload controls."
              hint="Single mode replaces the current file."
              [maxFileSize]="1024 * 1024"
              (filesSelected)="recordSelection('Avatar selected', $event)"
              (fileRemoved)="recordSingleFile('Avatar removed', $event)"
            />
          </div>
          <app-example-preview title="States" description="Single file, required validation, readonly, disabled, empty, and rejection states." [htmlCode]="examples.fileUpload4.html" [tsCode]="examples.fileUpload4.ts">
          <div preview>
            <ui-file-upload
              [formField]="demoForm.requiredProof"
              [showUploadButton]="false"
              accept=".pdf,image/*"
              label="Required Proof"
              description="Use Show validation before selecting a file."
              requiredMessage="Attach proof before submitting"
              hint="Signal Forms required validation."
              [maxFiles]="1"
              (filesSelected)="recordSelection('Proof selected', $event)"
            />

          </div>
        </app-example-preview>
          <app-example-preview title="States" description="Single file, required validation, readonly, disabled, empty, and rejection states." [htmlCode]="examples.fileUpload5.html" [tsCode]="examples.fileUpload5.ts">
          <div preview>
            <ui-file-upload
              [formField]="demoForm.readonlyFiles"
              label="Readonly Upload"
              description="Readonly state keeps the selected value protected."
              hint="Readonly through Signal Forms."
            />

          </div>
        </app-example-preview>
          <app-example-preview title="States" description="Single file, required validation, readonly, disabled, empty, and rejection states." [htmlCode]="examples.fileUpload6.html" [tsCode]="examples.fileUpload6.ts">
          <div preview>
            <ui-file-upload
              [formField]="demoForm.disabledFiles"
              label="Disabled Upload"
              description="Disabled state removes all upload actions."
              hint="Disabled through Signal Forms."
            />

          </div>
        </app-example-preview>
        </div>
      </app-examples-layout>
    </app-docs-page>
  `,
  styles: [`
    .file-output-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
      gap: 0.75rem;
      margin-top: 0.875rem;
    }

    .file-output-grid span {
      min-width: 0;
      overflow: hidden;
      padding: 0.75rem;
      border: 1px solid var(--ds-border);
      border-radius: var(--ds-control-radius);
      background: var(--ds-surface-muted);
      color: var(--ds-text-muted);
      font-size: 0.8125rem;
      font-weight: 700;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .file-states-grid {
      align-items: start;
    }

    .file-profile-demo {
      display: grid;
      place-items: center;
      justify-self: center;
      align-self: center;
      width: 12.5rem;
      max-width: 12.5rem;
      min-width: 12.5rem;
      min-height: 12.5rem;
      height: 12.5rem;
      max-height: 12.5rem;
      padding: 0;
      border: 0;
      border-radius: 999px;
      background: transparent !important;
      box-shadow: none !important;
      outline: 0 !important;
      overflow: visible;
      isolation: isolate;
    }

    .file-profile-demo::before,
    .file-profile-demo::after {
      display: none !important;
      content: none !important;
    }

    .file-states-grid > .file-profile-demo {
      padding: 0 !important;
      border: 0 !important;
      background: transparent !important;
      box-shadow: none !important;
      outline: 0 !important;
    }

    .file-profile-demo > ui-file-upload {
      display: block;
      width: 12.5rem;
      height: 12.5rem;
      max-width: 12.5rem;
      max-height: 12.5rem;
      padding: 0;
      background: transparent !important;
      box-shadow: none !important;
      outline: 0 !important;
      border-radius: 999px;
      overflow: visible;
    }

    @media (max-width: 900px) {
      .file-profile-demo {
        margin: 1.25rem auto 0;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FileUploadExamplesComponent {
  protected readonly examples = UIFileUploadExampleTemplate;

  protected readonly selectionEvent = signal('waiting');
  protected readonly uploadEvent = signal('waiting');
  protected readonly editEvent = signal('waiting');

  protected readonly model = signal<FileUploadModel>({
    documents: [],
    directUpload: [],
    images: [],
    avatar: [],
    requiredProof: [],
    readonlyFiles: [],
    disabledFiles: []
  });

  protected readonly demoForm = form(this.model, path => {
    required(path.documents, { message: 'Upload at least one project document' });
    validate(path.documents, ({ value }) => value().length ? undefined : requiredError({ message: 'Upload at least one project document' }));
    required(path.requiredProof, { message: 'Attach proof before submitting' });
    validate(path.requiredProof, ({ value }) => value().length ? undefined : requiredError({ message: 'Attach proof before submitting' }));
    readonlyField(path.readonlyFiles, { when: () => true });
    disabled(path.disabledFiles, { when: () => true });
  });

  protected readonly uploadHandler: UiFileUploadUploader = (files, context) => merge(
    ...files.map((file, index) => this.createUploadProgress(file, context, index))
  );
  protected readonly deleteHandler: UiFileUploadDeleter = () => Promise.resolve();

  protected readonly documentStatus = computed(() => this.formatStatus('Docs', this.model().documents));
  protected readonly directUploadStatus = computed(() => this.formatStatus('Direct', this.model().directUpload));
  protected readonly imageStatus = computed(() => this.formatStatus('Images', this.model().images));
  protected readonly firstDocumentUrl = computed(() => {
    const firstFile = this.model().documents[0];
    return firstFile?.objectUrl ? 'ready: ' + firstFile.objectUrl.slice(0, 24) + '...' : 'none';
  });
  protected readonly firstDocumentBase64 = computed(() => {
    const base64 = this.model().documents[0]?.base64 ?? '';
    return base64 ? `${base64.length} chars` : 'none';
  });

  protected readonly sections: DocsPageSection[] = [
    { id: 'basic', label: 'Documents' },
    { id: 'direct', label: 'Direct Upload' },
    { id: 'images', label: 'Image Studio' },
    { id: 'states', label: 'States' }
  ];

  protected showValidation(): void {
    this.demoForm().markAsTouched();
    this.demoForm.documents().markAsTouched();
    this.demoForm.documents().markAsDirty();
    this.demoForm.requiredProof().markAsTouched();
    this.demoForm.requiredProof().markAsDirty();
    this.selectionEvent.set('validation requested');
  }

  protected recordSelection(scope: string, files: readonly UiFileUploadItem[]): void {
    this.selectionEvent.set(`${scope}: ${files.length}`);
  }

  protected recordSingleFile(scope: string, file: UiFileUploadItem): void {
    this.uploadEvent.set(`${scope}: ${file.name}`);
  }

  protected recordEdited(file: UiFileUploadItem): void {
    const size = file.crop !== 'original' ? ` ${Math.round(file.cropWidth)}%x${Math.round(file.cropHeight)}%` : '';
    this.editEvent.set(`${file.name}: ${file.rotation} deg ${file.crop}${size}`);
  }

  private createUploadProgress(file: UiFileUploadItem, context: UiFileUploadContext, index: number) {
    return interval(120 + index * 30).pipe(
      take(10),
      tap(step => context.setProgress(file.id, (step + 1) * 10)),
      finalize(() => context.complete(file.id, `https://cdn.example.local/uploads/${encodeURIComponent(file.name)}`))
    );
  }

  private formatStatus(label: string, files: readonly UiFileUploadItem[]): string {
    const completed = files.filter(file => file.status === 'completed').length;
    const uploading = files.filter(file => file.status === 'uploading').length;
    return `${label}: ${files.length} selected | ${uploading} uploading | ${completed} uploaded`;
  }
}
