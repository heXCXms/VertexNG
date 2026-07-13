const exampleTypeScript = `export class FileUploadExamplesComponent {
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
      return base64 ? \`\${base64.length} chars\` : 'none';
    });

  protected showValidation(): void {
      this.demoForm().markAsTouched();
      this.demoForm.documents().markAsTouched();
      this.demoForm.documents().markAsDirty();
      this.demoForm.requiredProof().markAsTouched();
      this.demoForm.requiredProof().markAsDirty();
      this.selectionEvent.set('validation requested');
    }

  protected recordSelection(scope: string, files: readonly UiFileUploadItem[]): void {
      this.selectionEvent.set(\`\${scope}: \${files.length}\`);
    }

  protected recordSingleFile(scope: string, file: UiFileUploadItem): void {
      this.uploadEvent.set(\`\${scope}: \${file.name}\`);
    }

  protected recordEdited(file: UiFileUploadItem): void {
      const size = file.crop !== 'original' ? \` \${Math.round(file.cropWidth)}%x\${Math.round(file.cropHeight)}%\` : '';
      this.editEvent.set(\`\${file.name}: \${file.rotation} deg \${file.crop}\${size}\`);
    }

  private createUploadProgress(file: UiFileUploadItem, context: UiFileUploadContext, index: number) {
      return interval(120 + index * 30).pipe(
        take(10),
        tap(step => context.setProgress(file.id, (step + 1) * 10)),
        finalize(() => context.complete(file.id, \`https://cdn.example.local/uploads/\${encodeURIComponent(file.name)}\`))
      );
    }

  private formatStatus(label: string, files: readonly UiFileUploadItem[]): string {
      const completed = files.filter(file => file.status === 'completed').length;
      const uploading = files.filter(file => file.status === 'uploading').length;
      return \`\${label}: \${files.length} selected | \${uploading} uploading | \${completed} uploaded\`;
    }
}`;

export const UIFileUploadExampleTemplate = {
  fileUpload1: { html: `<div class="example-preview example-preview--wrap">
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
          </div>`, ts: exampleTypeScript },
  fileUpload2: { html: `<div class="example-preview example-preview--wrap">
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
          />`, ts: exampleTypeScript },
  fileUpload3: { html: `<div class="example-preview example-preview--wrap">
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
          />`, ts: exampleTypeScript },
  fileUpload4: { html: `<ui-file-upload
              [formField]="demoForm.requiredProof"
              [showUploadButton]="false"
              accept=".pdf,image/*"
              label="Required Proof"
              description="Use Show validation before selecting a file."
              requiredMessage="Attach proof before submitting"
              hint="Signal Forms required validation."
              [maxFiles]="1"
              (filesSelected)="recordSelection('Proof selected', $event)"
            />`, ts: exampleTypeScript },
  fileUpload5: { html: `<ui-file-upload
              [formField]="demoForm.readonlyFiles"
              label="Readonly Upload"
              description="Readonly state keeps the selected value protected."
              hint="Readonly through Signal Forms."
            />`, ts: exampleTypeScript },
  fileUpload6: { html: `<ui-file-upload
              [formField]="demoForm.disabledFiles"
              label="Disabled Upload"
              description="Disabled state removes all upload actions."
              hint="Disabled through Signal Forms."
            />`, ts: exampleTypeScript }
} as const;
