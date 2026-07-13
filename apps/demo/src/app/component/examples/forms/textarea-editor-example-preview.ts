const exampleTypeScript = `export class TextareaEditorExamplesComponent {
  protected readonly model = signal<TextareaEditorModel>({
      bio: '',
      notes: 'Read-only operational notes.',
      summary: 'Autosize fields are useful for comments and operational notes.',
      readonlyNotes: 'Published notes can be reviewed but not edited.',
      wrapperReadonlyNotes: 'This note is locked by the wrapper readonly input.',
      wrapperDisabledNotes: 'This note is disabled by the wrapper disabled input.',
      description: '',
      compactDescription: 'Quarterly release notes',
      readonlyDescription: 'Published content can be reviewed here without toolbar edits.',
      disabledDescription: 'Archived content is unavailable.',
      wrapperReadonlyDescription: 'This editor is locked by the wrapper readonly input.',
      wrapperDisabledDescription: 'This editor is disabled by the wrapper disabled input.'
    });

  protected readonly textareaEvent = signal('Waiting for textarea interaction');

  protected readonly editorEvent = signal('Waiting for editor interaction');

  protected readonly formatEvent = signal('Waiting for formatting');

  protected readonly demoForm = form(this.model, path => {
      required(path.bio, { message: 'Bio is required' });
      minLength(path.bio, 10, { message: 'Use at least 10 characters' });
      maxLength(path.bio, 160, { message: 'Keep the bio under 160 characters' });
      minLength(path.summary, 12, { message: 'Use at least 12 characters' });
      required(path.description, { message: 'Description is required' });
      maxLength(path.description, 240, { message: 'Keep the description under 240 characters' });
      readonlyField(path.readonlyNotes, { when: () => true });
      disabled(path.notes, { when: () => true });
      readonlyField(path.readonlyDescription, { when: () => true });
      disabled(path.disabledDescription, { when: () => true });
    });

  protected readonly textareaStatus = computed(() => {
      const value = this.model();
      return \`Bio: \${value.bio.length}/160 | Summary: \${value.summary.length} | Readonly: \${value.readonlyNotes.length}\`;
    });

  protected readonly editorStatus = computed(() => {
      const value = this.model();
      return \`Editor: \${this.formatRichTextLength(value.description)}/240 | Compact: \${this.formatRichTextLength(value.compactDescription)} | Readonly: \${this.formatRichTextLength(value.readonlyDescription)}\`;
    });

  protected isActive(section: string): boolean {
      return this.routeSection === section || this.routeSection === 'all';
    }

  protected showValidation(): void {
      this.demoForm().markAsTouched();
      this.demoForm.bio().markAsTouched();
      this.demoForm.bio().markAsDirty();
      this.demoForm.description().markAsTouched();
      this.demoForm.description().markAsDirty();
      this.textareaEvent.set('validation requested');
      this.editorEvent.set('validation requested');
    }

  protected recordTextarea(scope: string, value: string): void {
      this.textareaEvent.set(\`\${scope}: \${this.formatLength(value)}\`);
    }

  protected recordEditor(scope: string, value: string): void {
      this.editorEvent.set(\`\${scope}: \${this.formatLength(value)}\`);
    }

  protected recordFormat(format: UiEditorFormat): void {
      this.formatEvent.set(format);
    }

  private formatLength(value: string): string {
      return \`\${value.length} chars\`;
    }

  private formatRichTextLength(value: string): number {
      return uiEditorPlainText(value).length;
    }
}`;

export const UITextareaEditorExampleTemplate = {
  textareaEditor1: { ts: exampleTypeScript },
  textareaEditor2: { html: `<div class="example-preview example-preview--wrap">
              <span class="docs-status-chip">{{ editorStatus() }}</span>
              <span class="docs-status-chip">Editor event: {{ editorEvent() }}</span>
              <span class="docs-status-chip">Format: {{ formatEvent() }}</span>
            </div>
            <ui-editor
              [control]="demoForm.description"
              label="Editor"
              placeholder="Write details"
              height="180px"
              [maxLength]="240"
              [showCharCount]="true"
              [showClear]="true"
              hint="Use the toolbar or keyboard input"
              requiredMessage="Description is required"
              maxLengthMessage="Keep the description under 240 characters"
              (valueChange)="recordEditor('Editor', $event)"
              (clear)="recordEditor('Editor', '')"
              (format)="recordFormat($event)"
              (focus)="editorEvent.set('Editor: focus')"
              (blur)="editorEvent.set('Editor: blur')"
            />`, ts: exampleTypeScript },
  textareaEditor3: { ts: exampleTypeScript },
  textareaEditor3Item1: { html: `<ui-editor
                [control]="demoForm.compactDescription"
                label="Compact Editor"
                placeholder="Short update"
                height="120px"
                minHeight="96px"
                size="small"
                resize="none"
                [formats]="['bold', 'italic', 'link']"
                (valueChange)="recordEditor('Compact Editor', $event)"
                (format)="recordFormat($event)"
              />` },
  textareaEditor3Item2: { html: `<ui-editor
                [control]="demoForm.readonlyDescription"
                label="Readonly Toolbar"
                placeholder="Locked content"
                height="120px"
                minHeight="96px"
                [formats]="['bold', 'quote', 'code']"
                (valueChange)="recordEditor('Readonly Toolbar', $event)"
                (format)="recordFormat($event)"
              />` },
  textareaEditor3Item3: { html: `<ui-editor
                [control]="demoForm.disabledDescription"
                label="Disabled Editor"
                placeholder="Disabled content"
                height="120px"
                minHeight="96px"
                [formats]="['bold', 'italic', 'bulletList']"
                (valueChange)="recordEditor('Disabled Editor', $event)"
                (format)="recordFormat($event)"
              />` },
  textareaEditor3Item4: { html: `<ui-editor
                [control]="demoForm.wrapperReadonlyDescription"
                [readonly]="true"
                label="Wrapper Readonly Editor"
                placeholder="Locked by API"
                height="120px"
                minHeight="96px"
                [formats]="['bold', 'italic', 'link']"
                (valueChange)="recordEditor('Wrapper Readonly Editor', $event)"
                (format)="recordFormat($event)"
              />` },
  textareaEditor3Item5: { html: `<ui-editor
                [control]="demoForm.wrapperDisabledDescription"
                [disabled]="true"
                label="Wrapper Disabled Editor"
                placeholder="Disabled by API"
                height="120px"
                minHeight="96px"
                [formats]="['bold', 'italic', 'bulletList']"
                (valueChange)="recordEditor('Wrapper Disabled Editor', $event)"
                (format)="recordFormat($event)"
              />` },
  textareaEditor1Item1: { html: `<ui-textarea
              [control]="demoForm.bio"
              [showClear]="true"
              [showCharacterCount]="true"
              [maxLength]="160"
              label="Bio"
              placeholder="Write a short bio"
              hint="Required, clearable, and limited to 160 characters"
              requiredMessage="Bio is required"
              minLengthMessage="Use at least 10 characters"
              maxLengthMessage="Keep the bio under 160 characters"
              (onValueChange)="recordTextarea('Bio', $event)"
              (onClear)="recordTextarea('Bio', '')"
              (onFocus)="textareaEvent.set('Bio: focus')"
              (onBlur)="textareaEvent.set('Bio: blur')"
            />` },
  textareaEditor1Item2: { html: `<ui-textarea
              [control]="demoForm.summary"
              [autoResize]="true"
              [autoResizeMinRows]="2"
              [autoResizeMaxRows]="5"
              resize="none"
              label="Autosize Summary"
              placeholder="Type multiple lines"
              hint="Autosizes between 2 and 5 rows"
              minLengthMessage="Use at least 12 characters"
              (onValueChange)="recordTextarea('Summary', $event)"
            />` },
  textareaEditor1Item3: { html: `<ui-textarea [control]="demoForm.readonlyNotes" resize="none" label="Readonly Notes" />` },
  textareaEditor1Item4: { html: `<ui-textarea [control]="demoForm.notes" resize="none" label="Disabled Notes" placeholder="Cannot edit" />` },
  textareaEditor1Item5: { html: `<ui-textarea
              [control]="demoForm.wrapperReadonlyNotes"
              [readonly]="true"
              resize="none"
              label="Wrapper Readonly"
              hint="Locked through the component API"
              (onValueChange)="recordTextarea('Wrapper Readonly', $event)"
            />` },
  textareaEditor1Item6: { html: `<ui-textarea
              [control]="demoForm.wrapperDisabledNotes"
              [disabled]="true"
              resize="none"
              label="Wrapper Disabled"
              hint="Disabled through the component API"
              (onValueChange)="recordTextarea('Wrapper Disabled', $event)"
            />` }
} as const;
