import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { disabled, form, minLength, required } from '@angular/forms/signals';
import { UiEditorComponent } from '@angular-signal-form-design-system/design-system/material/forms/ui-editor/ui-editor.component';
import { UiTextareaComponent } from '@angular-signal-form-design-system/design-system/material/forms/ui-textarea/ui-textarea.component';
import { DocsPageComponent, DocsPageSection, DocsPageStat } from '../docs-page/docs-page.component';

interface TextareaEditorModel {
  bio: string;
  notes: string;
  description: string;
}

@Component({
  selector: 'app-textarea-editor-examples',
  standalone: true,
  imports: [DocsPageComponent, UiEditorComponent, UiTextareaComponent],
  template: `
    <app-docs-page
      kicker="Forms"
      title="Textarea & Editor"
      description="Long text wrappers without legacy value models or internal form controls."
      [sections]="sections"
      [stats]="stats"
    >
      <section id="textarea" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Textarea</h2>
          <p>Resizable plain text fields with hints and validation.</p>
        </div>
        <div class="example-card">
          <div class="field-grid field-grid--single">
            <ui-textarea [control]="demoForm.bio" label="Bio" placeholder="Write a short bio" hint="Plain textarea wrapper" />
            <ui-textarea [control]="demoForm.notes" label="Disabled Notes" placeholder="Cannot edit" />
          </div>
        </div>
      </section>

      <section id="editor" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Editor</h2>
          <p>Rich-text style surface backed by a signal form field.</p>
        </div>
        <div class="example-card">
          <ui-editor [control]="demoForm.description" label="Editor" placeholder="Write details" height="180px" />
        </div>
      </section>
    </app-docs-page>
  `,
  changeDetection: ChangeDetectionStrategy.Eager
})
export class TextareaEditorExamplesComponent {
  protected readonly model = signal<TextareaEditorModel>({
    bio: '',
    notes: 'Read-only operational notes.',
    description: 'This editor is backed directly by an Angular signal form field.'
  });

  protected readonly demoForm = form(this.model, path => {
    required(path.bio, { message: 'Bio is required' });
    minLength(path.bio, 10, { message: 'Use at least 10 characters' });
    disabled(path.notes, { when: () => true });
  });

  protected readonly sections: DocsPageSection[] = [
    { id: 'textarea', label: 'Textarea' },
    { id: 'editor', label: 'Editor' }
  ];

  protected readonly stats: DocsPageStat[] = [
    { value: 'Long', label: 'Text' },
    { value: 'Field', label: 'API' },
    { value: 'Mat', label: 'Errors' }
  ];
}
