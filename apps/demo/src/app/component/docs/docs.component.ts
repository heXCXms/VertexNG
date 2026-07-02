import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { form, required } from '@angular/forms/signals';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';
import { map } from 'rxjs';
import {
  DesignSystemThemeService,
  UiAlertComponent,
  UiButtonComponent,
  UiCardComponent,
  UiCheckboxComponent,
  UiDialogComponent,
  UiDrawerComponent,
  UiIconButtonComponent,
  UiAutocompleteComponent,
  UiInputComponent,
  UiRadioComponent,
  UiSelectComponent,
  UiSpinnerComponent,
  UiSplitButtonComponent,
  UiTableComponent,
  UiTextareaComponent,
  UiToastComponent
} from '@angular-signal-form-design-system/design-system';

interface ComponentDoc {
  id: string;
  name: string;
  category: string;
  status: string;
  description: string;
  selector: string;
  usage: string;
  api: readonly Record<string, string>[];
}

interface ComponentCategory {
  name: string;
  items: readonly ComponentDoc[];
}

interface TestFormModel {
  name: string;
}

const DOCS: readonly ComponentCategory[] = [
  {
    name: 'Actions',
    items: [
      {
        id: 'ui-button',
        name: 'Button',
        category: 'Actions',
        status: 'Stable',
        description: 'Primary command component with icon, loading, disabled, size, color, rounded, and variant APIs.',
        selector: 'ui-button',
        usage: `<ui-button labelKey="docs.primaryAction" icon="check" />`,
        api: [
          { property: 'labelKey', detail: 'Translation key used for the visible button label.' },
          { property: 'icon', detail: 'Icon registry name. Components never receive direct SVG paths.' },
          { property: 'pressed', detail: 'Typed output emitted only when the button can be activated.' }
        ]
      },
      {
        id: 'ui-icon-button',
        name: 'IconButton',
        category: 'Actions',
        status: 'Stable',
        description: 'Compact icon-only command for dense toolbars and table actions.',
        selector: 'ui-icon-button',
        usage: `<ui-icon-button icon="search" labelKey="docs.iconAction" />`,
        api: [
          { property: 'icon', detail: 'Required icon registry name.' },
          { property: 'ariaLabelKey', detail: 'Accessible label translation key.' },
          { property: 'pressed', detail: 'Mouse event output for command handling.' }
        ]
      },
      {
        id: 'ui-split-button',
        name: 'SplitButton',
        category: 'Actions',
        status: 'Stable',
        description: 'Primary action plus secondary menu trigger using the same tokenized command surface.',
        selector: 'ui-split-button',
        usage: `<ui-split-button labelKey="docs.splitAction" icon="calendar" />`,
        api: [
          { property: 'action', detail: 'Primary action output.' },
          { property: 'menuOpened', detail: 'Secondary menu trigger output.' },
          { property: 'loading', detail: 'Disables both action areas while work is pending.' }
        ]
      }
    ]
  },
  {
    name: 'Forms',
    items: [
      {
        id: 'ui-input',
        name: 'Input',
        category: 'Forms',
        status: 'Stable',
        description: 'Signal model text input with label, placeholder, hint, error, readonly, and disabled states.',
        selector: 'ui-input',
        usage: `<ui-input label="Name" [(value)]="name" />`,
        api: [
          { property: 'value', detail: 'Signal model for two-way binding.' },
          { property: 'signalControl', detail: 'Angular Signal Forms Field such as realForm.name for direct field value and state binding.' },
          { property: 'error', detail: 'Static error message shown only when touched or dirty and invalid.' }
        ]
      },
      {
        id: 'ui-autocomplete',
        name: 'AutoComplete',
        category: 'Forms',
        status: 'Stable',
        description: 'Search input with static suggestions, async API suggestions, and custom option templates.',
        selector: 'ui-autocomplete',
        usage: `<ui-autocomplete label="Assignee" [(value)]="assignee" [apiFn]="searchPeople" />`,
        api: [
          { property: 'options', detail: 'Static suggestion list.' },
          { property: 'apiFn', detail: 'Async or sync suggestion provider receiving the current query.' },
          { property: 'selected', detail: 'Typed output emitted with the selected option.' }
        ]
      },
      {
        id: 'ui-select',
        name: 'Select',
        category: 'Forms',
        status: 'Stable',
        description: 'Signal select field with typed option objects, custom templates, and async options.',
        selector: 'ui-select',
        usage: `<ui-select label="Role" [(value)]="role" [options]="roleOptions" />`,
        api: [
          { property: 'options', detail: 'Readonly list of { label, value, disabled, description } options.' },
          { property: 'apiFn', detail: 'Optional async/static provider used when the dropdown opens.' },
          { property: 'value', detail: 'Selected value signal model.' }
        ]
      },
      {
        id: 'ui-checkbox',
        name: 'Checkbox',
        category: 'Forms',
        status: 'Stable',
        description: 'Boolean signal control for toggles, confirmations, and multi-step form consent.',
        selector: 'ui-checkbox',
        usage: `<ui-checkbox label="Active" [(value)]="active" />`,
        api: [
          { property: 'value', detail: 'Boolean signal model.' },
          { property: 'required', detail: 'Marks the control as required.' },
          { property: 'disabled', detail: 'Prevents interaction and applies disabled styling.' }
        ]
      },
      {
        id: 'ui-radio',
        name: 'Radio',
        category: 'Forms',
        status: 'Stable',
        description: 'Accessible radio group with translated labels and typed option state.',
        selector: 'ui-radio',
        usage: `<ui-radio label="Channel" name="channel" [(value)]="channel" [options]="channelOptions" />`,
        api: [
          { property: 'options', detail: 'Readonly list of radio options.' },
          { property: 'name', detail: 'Native radio group name.' },
          { property: 'value', detail: 'Selected option signal model.' }
        ]
      },
      {
        id: 'ui-textarea',
        name: 'Textarea',
        category: 'Forms',
        status: 'Stable',
        description: 'Multi-line text field for notes and comments with the same form-control base API.',
        selector: 'ui-textarea',
        usage: `<ui-textarea label="Notes" [(value)]="notes" />`,
        api: [
          { property: 'value', detail: 'Text signal model.' },
          { property: 'readonly', detail: 'Keeps content readable without allowing edits.' },
          { property: 'hint', detail: 'Static helper text shown when the control is not in an error state.' }
        ]
      }
    ]
  },
  {
    name: 'Feedback',
    items: [
      {
        id: 'ui-alert',
        name: 'Alert',
        category: 'Feedback',
        status: 'Stable',
        description: 'Inline status message for important system, validation, or workflow feedback.',
        selector: 'ui-alert',
        usage: `<ui-alert labelKey="docs.successTitle" messageKey="docs.successMessage" icon="alert" />`,
        api: [
          { property: 'labelKey', detail: 'Heading translation key.' },
          { property: 'messageKey', detail: 'Body translation key.' },
          { property: 'icon', detail: 'Icon registry name.' }
        ]
      },
      {
        id: 'ui-toast',
        name: 'Toast',
        category: 'Feedback',
        status: 'Stable',
        description: 'Transient notification primitive with dismiss output and live-region semantics.',
        selector: 'ui-toast',
        usage: `<ui-toast messageKey="docs.successMessage" />`,
        api: [
          { property: 'messageKey', detail: 'Notification message translation key.' },
          { property: 'dismissed', detail: 'Output fired when the close action is used.' },
          { property: 'color', detail: 'Semantic color input inherited from the base component.' }
        ]
      },
      {
        id: 'ui-spinner',
        name: 'Spinner',
        category: 'Feedback',
        status: 'Stable',
        description: 'Lightweight loading indicator with tokenized color and accessible status text.',
        selector: 'ui-spinner',
        usage: `<ui-spinner labelKey="feedback.loading" />`,
        api: [
          { property: 'labelKey', detail: 'Accessible loading label translation key.' },
          { property: 'size', detail: 'Shared component size token.' },
          { property: 'color', detail: 'Shared semantic color token.' }
        ]
      }
    ]
  },
  {
    name: 'Overlays',
    items: [
      {
        id: 'ui-dialog',
        name: 'Dialog',
        category: 'Overlays',
        status: 'Stable',
        description: 'Modal surface for focused tasks with projected content and base overlay lifecycle.',
        selector: 'ui-dialog',
        usage: `<ui-dialog #dialog titleKey="docs.dialogTitle">...</ui-dialog>`,
        api: [
          { property: 'open()', detail: 'Opens the overlay.' },
          { property: 'close()', detail: 'Closes the overlay and emits lifecycle output.' },
          { property: 'titleKey', detail: 'Dialog title translation key.' }
        ]
      },
      {
        id: 'ui-drawer',
        name: 'Drawer',
        category: 'Overlays',
        status: 'Stable',
        description: 'Side panel for auxiliary workflows, filters, and contextual editing.',
        selector: 'ui-drawer',
        usage: `<ui-drawer #drawer titleKey="docs.drawerTitle">...</ui-drawer>`,
        api: [
          { property: 'openState', detail: 'Readonly signal for current overlay state.' },
          { property: 'toggle()', detail: 'Toggles the drawer state.' },
          { property: 'titleKey', detail: 'Drawer title translation key.' }
        ]
      }
    ]
  },
  {
    name: 'Data Display',
    items: [
      {
        id: 'ui-table',
        name: 'Table',
        category: 'Data Display',
        status: 'Stable',
        description: 'Simple data table with translated headers, empty state, and portable row data.',
        selector: 'ui-table',
        usage: `<ui-table [columns]="columns" [rows]="rows" />`,
        api: [
          { property: 'columns', detail: 'Readonly list of { headerKey, field } column definitions.' },
          { property: 'rows', detail: 'Readonly row records rendered by field name.' },
          { property: 'emptyKey', detail: 'Translation key for the empty state.' }
        ]
      },
      {
        id: 'ui-card',
        name: 'Card',
        category: 'Data Display',
        status: 'Stable',
        description: 'Composable content container with translated title, description, eyebrow, and icon.',
        selector: 'ui-card',
        usage: `<ui-card titleKey="docs.cardTitle" descriptionKey="docs.cardDescription" />`,
        api: [
          { property: 'titleKey', detail: 'Title translation key.' },
          { property: 'descriptionKey', detail: 'Description translation key.' },
          { property: 'ng-content', detail: 'Projected body content.' }
        ]
      }
    ]
  }
];

@Component({
  selector: 'app-docs',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    UiAlertComponent,
    UiButtonComponent,
    UiCardComponent,
    UiCheckboxComponent,
    UiDialogComponent,
    UiDrawerComponent,
    UiIconButtonComponent,
    UiAutocompleteComponent,
    UiInputComponent,
    UiRadioComponent,
    UiSelectComponent,
    UiSpinnerComponent,
    UiSplitButtonComponent,
    UiTableComponent,
    UiTextareaComponent,
    UiToastComponent
  ],
  templateUrl: './docs.component.html',
  styleUrl: './docs.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DocsComponent {
  private readonly route = inject(ActivatedRoute);
  protected readonly theme = inject(DesignSystemThemeService);

  protected readonly categories = DOCS;
  protected readonly docs = DOCS.flatMap(category => category.items);
  protected readonly selectedId = toSignal(
    this.route.paramMap.pipe(map(params => params.get('componentId') ?? 'ui-button')),
    { initialValue: 'ui-button' }
  );
  protected readonly selectedDoc = computed(() => (
    this.docs.find(doc => doc.id === this.selectedId()) ?? this.docs[0]!
  ));
  protected readonly apiRows = computed(() => this.selectedDoc().api);

  protected readonly apiColumns = [
    { headerKey: 'docs.columnProperty', field: 'property' },
    { headerKey: 'docs.columnDetail', field: 'detail' }
  ];

  protected readonly name = signal('Mukesh');
  protected readonly testForm = signal<TestFormModel>({ name: '' });
  protected readonly realForm = form(this.testForm, path => {
    required(path.name, { message: 'Name is required' });
  });
  protected readonly assignee = signal('');
  protected readonly role = signal('admin');
  protected readonly notes = signal('Signal-first component APIs');
  protected readonly active = signal(true);
  protected readonly channel = signal('email');

  protected readonly roleOptions = [
    { label: 'Administrator', value: 'admin', description: 'Full access to system settings' },
    { label: 'Clinician', value: 'clinician', description: 'Care team member access' },
    { label: 'Read only', value: 'readonly', disabled: true, description: 'Disabled option example' }
  ];

  protected readonly channelOptions = [
    { label: 'Email', value: 'email', description: 'Send delivery updates by email' },
    { label: 'SMS', value: 'sms', description: 'Send short mobile notifications' }
  ];

  protected readonly peopleOptions = [
    { label: 'Avi Patel', value: 'avi', description: 'Product owner' },
    { label: 'Mukesh Patel', value: 'mukesh', description: 'Frontend engineer' },
    { label: 'Nina Shah', value: 'nina', description: 'Design systems lead' }
  ];

  protected readonly searchPeople = async (query: string) => {
    await new Promise(resolve => setTimeout(resolve, 150));
    const normalized = query.toLowerCase().trim();
    return this.peopleOptions.filter(option => option.label.toLowerCase().includes(normalized));
  };

  protected readonly dataColumns = [
    { headerKey: 'docs.columnComponent', field: 'component' },
    { headerKey: 'docs.columnCategory', field: 'category' }
  ];

  protected readonly dataRows = [
    { component: 'ui-button', category: 'actions' },
    { component: 'ui-input', category: 'forms' },
    { component: 'ui-dialog', category: 'overlays' }
  ];

  protected readonly signalFormUsage = `testForm = signal<TestFormModel>({ name: '' });
realForm = form(this.testForm, path => {
  required(path.name, { message: 'Name is required' });
});

<ui-input label="Name" [signalControl]="realForm.name" />`;
}
