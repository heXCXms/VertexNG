import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';
import { ChangeDetectionStrategy, Component, ElementRef, SecurityContext, computed, effect, inject, input, output, signal, viewChild } from '@angular/core';
import { Field } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DomSanitizer } from '@angular/platform-browser';
import { createUiId } from '@vertexng/design-system-types';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';
import { uiEditorPlainText } from './ui-editor-text';

export type UiEditorSize = 'small' | 'medium' | 'large';
export type UiEditorResize = 'none' | 'vertical' | 'both';
export type UiEditorFormat = 'bold' | 'italic' | 'quote' | 'code' | 'bulletList' | 'orderedList' | 'link';

interface UiEditorAction {
  format: UiEditorFormat;
  label: string;
  icon: string;
  fallback?: string;
}

interface EditorRenderView {
  editorClass: string;
  showToolbar: boolean;
  toolbarLabel: string;
  toolbarActions: UiEditorAction[];
  toolDisabled: boolean;
  label: string;
  labelId: string | null;
  showErrors: boolean;
  inputId: string;
  height: string;
  minHeight: string;
  placeholder: string;
  contentEditable: 'true' | 'false';
  tabIndex: number;
  describedBy: string | null;
  readonly: boolean;
  disabled: boolean;
  required: boolean;
  canClear: boolean;
  clearButtonAriaLabel: string;
  hint: string;
  hintId: string | null;
  showCharacterCount: boolean;
  countId: string | null;
  characterCount: number;
  maxLength: number | null;
  errorId: string | null;
  errorMessage: string;
}

@Component({
  selector: 'ui-editor',
  standalone: true,
  imports: [UiIconComponent, MatButtonModule, MatTooltipModule],
  templateUrl: './ui-editor.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-editor.component.scss'
})
export class UiEditorComponent {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly editorSurface = viewChild<ElementRef<HTMLElement>>('editorSurface');
  protected readonly isFocused = signal(false);

  control = input.required<Field<string>>();
  label = input<string>('');
  placeholder = input<string>('');
  inputId = input<string>(createUiId('ui-editor'));
  height = input<string>('320px');
  minHeight = input<string>('160px');
  size = input<UiEditorSize>('medium');
  resize = input<UiEditorResize>('vertical');
  toolbar = input<boolean>(true);
  readonly = input<boolean>(false);
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  formats = input<UiEditorFormat[]>(['bold', 'italic', 'bulletList', 'orderedList', 'link']);
  hint = input<string>('');
  maxLength = input<number | null>(null);
  showCharCount = input<boolean>(false);
  showCharacterCount = input<boolean>(false);
  showClear = input<boolean>(false);
  requiredMessage = input<string>('');
  minLengthMessage = input<string>('');
  maxLengthMessage = input<string>('');

  textChange = output<Event>();
  valueChange = output<string>();
  selectionChange = output<Event>();
  blur = output<void>();
  focus = output<void>();
  clear = output<void>();
  format = output<UiEditorFormat>();

  protected readonly field = computed(() => this.control()());
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly isReadonly = computed(() => this.field().readonly() || this.readonly());
  protected readonly editorClass = computed(() => [
    'ui-editor',
    `ui-editor--${this.size()}`,
    `ui-editor--resize-${this.resize()}`,
    this.showErrors() ? 'ui-editor--invalid' : '',
    this.isFocused() ? 'ui-editor--focused' : '',
    this.isDisabled() ? 'ui-editor--disabled' : '',
    this.isReadonly() ? 'ui-editor--readonly' : ''
  ].filter(Boolean).join(' '));
  protected readonly sanitizedValue = computed(() => this.cleanHtml(this.field().value()));
  protected readonly characterCount = computed(() => uiEditorPlainText(this.sanitizedValue()).length);
  protected readonly hasValue = computed(() => this.characterCount() > 0);
  protected readonly hasCharacterCount = computed(() => (this.showCharCount() || this.showCharacterCount()) && this.maxLength() != null);
  protected readonly canClear = computed(() => this.showClear() && this.hasValue() && !this.isDisabled() && !this.isReadonly());
  protected readonly toolbarActions = computed(() => this.formats()
    .map(format => this.actionByFormat(format))
    .filter((action): action is UiEditorAction => action != null));
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly labelId = computed(() => this.label() ? `${this.inputId()}-label` : null);
  protected readonly hintId = computed(() => this.hint() ? `${this.inputId()}-hint` : null);
  protected readonly countId = computed(() => this.hasCharacterCount() ? `${this.inputId()}-count` : null);
  protected readonly errorId = computed(() => this.showErrors() ? `${this.inputId()}-error` : null);
  protected readonly describedBy = computed(() => [
    this.showErrors() ? null : this.hintId(),
    this.countId(),
    this.errorId()
  ].filter(Boolean).join(' ') || null);
  protected readonly clearButtonAriaLabel = computed(() => this.label() ? `Clear ${this.label()}` : 'Clear editor');
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage(),
    minLengthMessage: this.minLengthMessage(),
    maxLengthMessage: this.maxLengthMessage()
  }));
  protected readonly editorView = computed<EditorRenderView>(() => {
    const label = this.label();
    const disabled = this.isDisabled();
    const readonly = this.isReadonly();
    const actions = this.toolbarActions();

    return {
      editorClass: this.editorClass(),
      showToolbar: this.toolbar() && actions.length > 0,
      toolbarLabel: label ? `${label} formatting tools` : 'Editor formatting tools',
      toolbarActions: actions,
      toolDisabled: disabled || readonly,
      label,
      labelId: this.labelId(),
      showErrors: this.showErrors(),
      inputId: this.inputId(),
      height: this.height(),
      minHeight: this.minHeight(),
      placeholder: this.placeholder(),
      contentEditable: disabled || readonly ? 'false' : 'true',
      tabIndex: disabled ? -1 : 0,
      describedBy: this.describedBy(),
      readonly,
      disabled,
      required: this.isRequired(),
      canClear: this.canClear(),
      clearButtonAriaLabel: this.clearButtonAriaLabel(),
      hint: this.hint(),
      hintId: this.hintId(),
      showCharacterCount: this.hasCharacterCount(),
      countId: this.countId(),
      characterCount: this.characterCount(),
      maxLength: this.maxLength(),
      errorId: this.errorId(),
      errorMessage: this.errorMessage()
    };
  });

  constructor() {
    effect(() => {
      const surface = this.editorSurface()?.nativeElement;
      const value = this.sanitizedValue();
      if (!surface || this.isFocused()) {
        return;
      }

      if (surface.innerHTML !== value) {
        surface.innerHTML = value;
      }
    });
  }

  handleInput(event: Event): void {
    const surface = this.editorSurface()?.nativeElement;
    if (!surface) {
      return;
    }

    if (this.isDisabled() || this.isReadonly()) {
      surface.innerHTML = this.sanitizedValue();
      return;
    }

    this.enforceMaxLength(surface);
    const nextValue = this.cleanHtml(surface.innerHTML);
    if (surface.innerHTML !== nextValue) {
      surface.innerHTML = nextValue;
    }

    this.field().value.set(nextValue);
    this.field().markAsDirty();
    this.textChange.emit(event);
    this.valueChange.emit(nextValue);
  }

  handleSelectionChange(event: Event): void {
    this.selectionChange.emit(event);
  }

  handleBeforeInput(event: Event): void {
    if (this.isDisabled() || this.isReadonly()) {
      event.preventDefault();
      return;
    }

    const inputEvent = event instanceof InputEvent ? event : null;
    const maxLength = this.maxLength();
    if (!inputEvent || maxLength == null || inputEvent.inputType.startsWith('delete')) {
      return;
    }

    const surface = this.editorSurface()?.nativeElement;
    const incomingLength = inputEvent.data?.length ?? 0;
    if (surface && incomingLength > 0 && surface.textContent && surface.textContent.length >= maxLength) {
      event.preventDefault();
    }
  }

  handleLockedInteraction(event: Event): void {
    if (this.isDisabled() || this.isReadonly()) {
      event.preventDefault();
    }
  }

  handleBlur(): void {
    this.isFocused.set(false);
    this.field().markAsTouched();
    this.blur.emit();
  }

  handleFocus(): void {
    this.isFocused.set(true);
    this.focus.emit();
  }

  handlePaste(event: ClipboardEvent): void {
    if (this.isDisabled() || this.isReadonly()) {
      event.preventDefault();
      return;
    }

    const text = event.clipboardData?.getData('text/plain') ?? '';
    if (!text) {
      return;
    }

    event.preventDefault();
    this.insertText(text);
  }

  clearValue(event?: MouseEvent): void {
    event?.preventDefault();
    event?.stopPropagation();
    if (this.isDisabled() || this.isReadonly()) {
      return;
    }

    this.field().value.set('');
    this.field().markAsDirty();
    const surface = this.editorSurface()?.nativeElement;
    if (surface) {
      surface.innerHTML = '';
    }
    this.valueChange.emit('');
    this.clear.emit();
  }

  applyFormat(format: UiEditorFormat): void {
    if (this.isDisabled() || this.isReadonly()) {
      return;
    }

    const surface = this.editorSurface()?.nativeElement;
    if (!surface) {
      return;
    }

    surface.focus();
    const doc = surface.ownerDocument;
    const selection = doc.getSelection();
    const range = this.rangeForSurface(surface, selection);
    const selectedText = selection?.toString() || this.placeholderText(format);
    const node = this.formattedNode(doc, format, selectedText);

    range.deleteContents();
    range.insertNode(node);
    range.setStartAfter(node);
    range.collapse(true);
    selection?.removeAllRanges();
    selection?.addRange(range);

    this.commitSurface(surface);
    this.format.emit(format);
  }

  private actionByFormat(format: UiEditorFormat): UiEditorAction | null {
    const actions: Record<UiEditorFormat, UiEditorAction> = {
      bold: { format, label: 'Bold', icon: '', fallback: 'B' },
      italic: { format, label: 'Italic', icon: '', fallback: 'I' },
      quote: { format, label: 'Quote', icon: 'align-left' },
      code: { format, label: 'Code', icon: 'code' },
      bulletList: { format, label: 'Bulleted list', icon: 'list' },
      orderedList: { format, label: 'Numbered list', icon: 'list-check' },
      link: { format, label: 'Link', icon: 'link' }
    };

    return actions[format] ?? null;
  }

  private placeholderText(format: UiEditorFormat): string {
    if (format === 'link') {
      return 'link text';
    }

    return 'text';
  }

  private formattedNode(doc: Document, format: UiEditorFormat, text: string): Node {
    const textNode = doc.createTextNode(text);

    switch (format) {
      case 'bold':
        return this.wrapElement(doc, 'strong', textNode);
      case 'italic':
        return this.wrapElement(doc, 'em', textNode);
      case 'quote':
        return this.wrapElement(doc, 'blockquote', textNode);
      case 'code':
        return this.wrapElement(doc, 'code', textNode);
      case 'bulletList': {
        const list = doc.createElement('ul');
        const item = doc.createElement('li');
        item.textContent = text;
        list.append(item);
        return list;
      }
      case 'orderedList': {
        const list = doc.createElement('ol');
        const item = doc.createElement('li');
        item.textContent = text;
        list.append(item);
        return list;
      }
      case 'link': {
        const link = doc.createElement('a');
        link.href = 'https://';
        link.textContent = text;
        return link;
      }
    }
  }

  private wrapElement(doc: Document, tagName: string, child: Node): HTMLElement {
    const element = doc.createElement(tagName);
    element.append(child);
    return element;
  }

  private rangeForSurface(surface: HTMLElement, selection: Selection | null): Range {
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      if (surface.contains(range.commonAncestorContainer)) {
        return range;
      }
    }

    const range = surface.ownerDocument.createRange();
    range.selectNodeContents(surface);
    range.collapse(false);
    return range;
  }

  private insertText(text: string): void {
    const surface = this.editorSurface()?.nativeElement;
    if (!surface) {
      return;
    }

    const doc = surface.ownerDocument;
    const selection = doc.getSelection();
    const range = this.rangeForSurface(surface, selection);
    const remaining = this.maxLength() == null ? text : text.slice(0, Math.max(0, this.maxLength()! - (surface.textContent?.length ?? 0)));
    const node = doc.createTextNode(remaining);
    range.deleteContents();
    range.insertNode(node);
    range.setStartAfter(node);
    range.collapse(true);
    selection?.removeAllRanges();
    selection?.addRange(range);
    this.commitSurface(surface);
  }

  private commitSurface(surface: HTMLElement): void {
    this.enforceMaxLength(surface);
    const nextValue = this.cleanHtml(surface.innerHTML);
    if (surface.innerHTML !== nextValue) {
      surface.innerHTML = nextValue;
    }
    this.field().value.set(nextValue);
    this.field().markAsDirty();
    this.valueChange.emit(nextValue);
  }

  private enforceMaxLength(surface: HTMLElement): void {
    const maxLength = this.maxLength();
    const text = surface.textContent ?? '';
    if (maxLength == null || text.length <= maxLength) {
      return;
    }

    surface.textContent = text.slice(0, maxLength);
  }

  private cleanHtml(value: string): string {
    const sanitized = this.sanitizer.sanitize(SecurityContext.HTML, value) ?? '';
    return uiEditorPlainText(sanitized).trim() ? sanitized : '';
  }
}
