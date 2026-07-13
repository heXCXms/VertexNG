import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { disabled, form, maxLength, minLength, readonly as readonlyField, required } from '@angular/forms/signals';
import { ActivatedRoute } from '@angular/router';
import { UiEditorComponent, UiEditorFormat } from '@vertexng/design-system/material/forms/ui-editor/ui-editor.component';
import { uiEditorPlainText } from '@vertexng/design-system/material/forms/ui-editor/ui-editor-text';
import { UiTextareaComponent } from '@vertexng/design-system/material/forms/ui-textarea/ui-textarea.component';
import { DocsPageComponent, DocsPageSection } from '../docs-page/docs-page.component';
import { ExamplePreviewComponent } from '../shared/example-preview.component';
import { ExamplesLayoutComponent } from '../shared/examples-layout.component';
import { UITextareaEditorExampleTemplate } from './textarea-editor-example-preview';

interface TextareaEditorModel {
  bio: string;
  notes: string;
  summary: string;
  readonlyNotes: string;
  wrapperReadonlyNotes: string;
  wrapperDisabledNotes: string;
  description: string;
  compactDescription: string;
  readonlyDescription: string;
  disabledDescription: string;
  wrapperReadonlyDescription: string;
  wrapperDisabledDescription: string;
}

@Component({
  selector: 'app-textarea-editor-examples',
  standalone: true,
  imports: [DocsPageComponent, UiEditorComponent, UiTextareaComponent, ExamplePreviewComponent, ExamplesLayoutComponent],
  template: `
    <app-docs-page
      kicker="Forms"
      [title]="pageTitle()"
      [description]="pageDescription()"
      [sections]="sections()"
    >
      @if (isActive('textarea')) {
      <app-examples-layout [columns]="2"
        id="textarea"
        kicker="Examples"
        title="Textarea"
        description="Resizable plain text fields with hints and validation."
      >
                <app-example-preview title="Bio" description="Resizable plain text fields with hints and validation." [htmlCode]="examples.textareaEditor1Item1.html" [tsCode]="examples.textareaEditor1.ts">
          <div preview class="field-grid">
            <ui-textarea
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
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Autosize Summary" description="Resizable plain text fields with hints and validation." [htmlCode]="examples.textareaEditor1Item2.html" [tsCode]="examples.textareaEditor1.ts">
          <div preview class="field-grid">
            <ui-textarea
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
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Readonly Notes" description="Resizable plain text fields with hints and validation." [htmlCode]="examples.textareaEditor1Item3.html" [tsCode]="examples.textareaEditor1.ts">
          <div preview class="field-grid">
            <ui-textarea [control]="demoForm.readonlyNotes" resize="none" label="Readonly Notes" />
          </div>
        </app-example-preview>

        <app-example-preview title="Disabled Notes" description="Resizable plain text fields with hints and validation." [htmlCode]="examples.textareaEditor1Item4.html" [tsCode]="examples.textareaEditor1.ts">
          <div preview class="field-grid">
            <ui-textarea [control]="demoForm.notes" resize="none" label="Disabled Notes" placeholder="Cannot edit" />
          </div>
        </app-example-preview>

        <app-example-preview title="Wrapper Readonly" description="Resizable plain text fields with hints and validation." [htmlCode]="examples.textareaEditor1Item5.html" [tsCode]="examples.textareaEditor1.ts">
          <div preview class="field-grid">
            <ui-textarea
            [control]="demoForm.wrapperReadonlyNotes"
            [readonly]="true"
            resize="none"
            label="Wrapper Readonly"
            hint="Locked through the component API"
            (onValueChange)="recordTextarea('Wrapper Readonly', $event)"
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Wrapper Disabled" description="Resizable plain text fields with hints and validation." [htmlCode]="examples.textareaEditor1Item6.html" [tsCode]="examples.textareaEditor1.ts">
          <div preview class="field-grid">
            <ui-textarea
            [control]="demoForm.wrapperDisabledNotes"
            [disabled]="true"
            resize="none"
            label="Wrapper Disabled"
            hint="Disabled through the component API"
            (onValueChange)="recordTextarea('Wrapper Disabled', $event)"
            />
          </div>
        </app-example-preview>
      </app-examples-layout>
      }

      @if (isActive('editor')) {
      <app-examples-layout [columns]="2"
        id="editor"
        kicker="Examples"
        title="Editor"
        description="Contenteditable rich text toolbar, size variants, limits, and states backed by signal form fields."
      >
        <div class="example-stack">
          <app-example-preview title="Editor" description="Contenteditable rich text toolbar, size variants, limits, and states backed by signal form fields." [htmlCode]="examples.textareaEditor2.html" [tsCode]="examples.textareaEditor2.ts">
          <div preview>
            <div class="example-preview example-preview--wrap">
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
            />

          </div>
        </app-example-preview>

                    <app-example-preview title="Compact Editor" description="Contenteditable rich text toolbar, size variants, limits, and states backed by signal form fields." [htmlCode]="examples.textareaEditor3Item1.html" [tsCode]="examples.textareaEditor3.ts">
            <div preview class="field-grid">
              <ui-editor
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
              />
            </div>
          </app-example-preview>

          <app-example-preview title="Readonly Toolbar" description="Contenteditable rich text toolbar, size variants, limits, and states backed by signal form fields." [htmlCode]="examples.textareaEditor3Item2.html" [tsCode]="examples.textareaEditor3.ts">
            <div preview class="field-grid">
              <ui-editor
              [control]="demoForm.readonlyDescription"
              label="Readonly Toolbar"
              placeholder="Locked content"
              height="120px"
              minHeight="96px"
              [formats]="['bold', 'quote', 'code']"
              (valueChange)="recordEditor('Readonly Toolbar', $event)"
              (format)="recordFormat($event)"
              />
            </div>
          </app-example-preview>

          <app-example-preview title="Disabled Editor" description="Contenteditable rich text toolbar, size variants, limits, and states backed by signal form fields." [htmlCode]="examples.textareaEditor3Item3.html" [tsCode]="examples.textareaEditor3.ts">
            <div preview class="field-grid">
              <ui-editor
              [control]="demoForm.disabledDescription"
              label="Disabled Editor"
              placeholder="Disabled content"
              height="120px"
              minHeight="96px"
              [formats]="['bold', 'italic', 'bulletList']"
              (valueChange)="recordEditor('Disabled Editor', $event)"
              (format)="recordFormat($event)"
              />
            </div>
          </app-example-preview>

          <app-example-preview title="Wrapper Readonly Editor" description="Contenteditable rich text toolbar, size variants, limits, and states backed by signal form fields." [htmlCode]="examples.textareaEditor3Item4.html" [tsCode]="examples.textareaEditor3.ts">
            <div preview class="field-grid">
              <ui-editor
              [control]="demoForm.wrapperReadonlyDescription"
              [readonly]="true"
              label="Wrapper Readonly Editor"
              placeholder="Locked by API"
              height="120px"
              minHeight="96px"
              [formats]="['bold', 'italic', 'link']"
              (valueChange)="recordEditor('Wrapper Readonly Editor', $event)"
              (format)="recordFormat($event)"
              />
            </div>
          </app-example-preview>

          <app-example-preview title="Wrapper Disabled Editor" description="Contenteditable rich text toolbar, size variants, limits, and states backed by signal form fields." [htmlCode]="examples.textareaEditor3Item5.html" [tsCode]="examples.textareaEditor3.ts">
            <div preview class="field-grid">
              <ui-editor
              [control]="demoForm.wrapperDisabledDescription"
              [disabled]="true"
              label="Wrapper Disabled Editor"
              placeholder="Disabled by API"
              height="120px"
              minHeight="96px"
              [formats]="['bold', 'italic', 'bulletList']"
              (valueChange)="recordEditor('Wrapper Disabled Editor', $event)"
              (format)="recordFormat($event)"
              />
            </div>
          </app-example-preview>
        </div>
      </app-examples-layout>
      }
    </app-docs-page>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TextareaEditorExamplesComponent {
  protected readonly examples = UITextareaEditorExampleTemplate;

  private readonly route = inject(ActivatedRoute);
  private readonly routeSection = this.route.snapshot.routeConfig?.path?.split('/').pop() ?? 'all';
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
    return `Bio: ${value.bio.length}/160 | Summary: ${value.summary.length} | Readonly: ${value.readonlyNotes.length}`;
  });

  protected readonly editorStatus = computed(() => {
    const value = this.model();
    return `Editor: ${this.formatRichTextLength(value.description)}/240 | Compact: ${this.formatRichTextLength(value.compactDescription)} | Readonly: ${this.formatRichTextLength(value.readonlyDescription)}`;
  });

  private readonly allSections: DocsPageSection[] = [
    { id: 'textarea', label: 'Textarea' },
    { id: 'editor', label: 'Editor' }
  ];

  protected readonly pageTitle = computed(() => this.allSections.find(section => section.id === this.routeSection)?.label ?? 'Textarea & Editor');

  protected readonly pageDescription = computed(() => this.routeSection === 'editor'
    ? 'Contenteditable rich text toolbar, size variants, limits, and states backed by signal form fields.'
    : 'Resizable plain text fields with hints, validation, autosize, readonly, and disabled states.');

  protected readonly sections = computed<DocsPageSection[]>(() => this.allSections.filter(section => this.isActive(section.id)));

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
    this.textareaEvent.set(`${scope}: ${this.formatLength(value)}`);
  }

  protected recordEditor(scope: string, value: string): void {
    this.editorEvent.set(`${scope}: ${this.formatLength(value)}`);
  }

  protected recordFormat(format: UiEditorFormat): void {
    this.formatEvent.set(format);
  }

  private formatLength(value: string): string {
    return `${value.length} chars`;
  }

  private formatRichTextLength(value: string): number {
    return uiEditorPlainText(value).length;
  }
}
