import {Component, computed, inject, signal, ChangeDetectionStrategy} from '@angular/core';
import {
  TabPanelCompatComponent as TabPanel,
  TabViewCompatComponent as TabView
} from '@angular-signal-form-design-system/design-system/material/ui-tab-view-compat/material-tabview-compat.component';
import {
  UiAutocompleteComponent
} from '@angular-signal-form-design-system/design-system/material/ui-autocomplete/ui-autocomplete.component';
import {
  UIAutocompleteOption,
  UIAutocompleteSelection
} from '@angular-signal-form-design-system/design-system-types/interface/UIAutocompleteOption';
import {UiAvatarComponent} from '@angular-signal-form-design-system/design-system/material/ui-avatar/ui-avatar.component';
import {UiButtonComponent} from '@angular-signal-form-design-system/design-system/material/ui-button/ui-button.component';
import {UiCardComponent} from '@angular-signal-form-design-system/design-system/material/ui-card/ui-card.component';
import {UiCheckboxComponent} from '@angular-signal-form-design-system/design-system/material/ui-checkbox/ui-checkbox.component';
import {
  CheckboxOption,
  UiCheckboxGroupComponent
} from '@angular-signal-form-design-system/design-system/material/ui-checkbox-group/ui-checkbox-group.component';
import {UiChipComponent} from '@angular-signal-form-design-system/design-system/material/ui-chip/ui-chip.component';
import {UiDatepickerComponent} from '@angular-signal-form-design-system/design-system/material/ui-datepicker/ui-datepicker.component';
import {UiDialogComponent} from '@angular-signal-form-design-system/design-system/material/ui-dialog/ui-dialog.component';
import {UiDividerComponent} from '@angular-signal-form-design-system/design-system/material/ui-divider/ui-divider.component';
import {UiImageComponent} from '@angular-signal-form-design-system/design-system/material/ui-image/ui-image.component';
import {UiInputComponent} from '@angular-signal-form-design-system/design-system/material/ui-input/ui-input.component';
import {UiMenuComponent} from '@angular-signal-form-design-system/design-system/material/ui-menu/ui-menu.component';
import {UiMessageComponent} from '@angular-signal-form-design-system/design-system/material/ui-message/ui-message.component';
import {UiMultiSelectComponent} from '@angular-signal-form-design-system/design-system/material/ui-multi-select/ui-multi-select.component';
import {UiInputNumberComponent} from '@angular-signal-form-design-system/design-system/material/ui-number/ui-number.component';
import {UiPasswordComponent} from '@angular-signal-form-design-system/design-system/material/ui-password/ui-password.component';
import {UiProgressBarComponent} from '@angular-signal-form-design-system/design-system/material/ui-progress-bar/ui-progress-bar.component';
import {RadioOption, UiRadioGroupComponent} from '@angular-signal-form-design-system/design-system/material/ui-radio-group/ui-radio-group.component';
import {UiSelectComponent} from '@angular-signal-form-design-system/design-system/material/ui-select/ui-select.component';
import {UiSkeletonComponent} from '@angular-signal-form-design-system/design-system/material/ui-skeleton/ui-skeleton.component';
import {UiSliderComponent} from '@angular-signal-form-design-system/design-system/material/ui-slider/ui-slider.component';
import {UiSplitButtonComponent} from '@angular-signal-form-design-system/design-system/material/ui-split-button/ui-split-button.component';
import {UiStepperComponent} from '@angular-signal-form-design-system/design-system/material/ui-stepper/ui-stepper.component';
import {TableColumn, TableConfig, UiTableComponent} from '@angular-signal-form-design-system/design-system/material/ui-table/ui-table.component';
import {UiTextareaComponent} from '@angular-signal-form-design-system/design-system/material/ui-textarea/ui-textarea.component';
import {UiToastComponent, UiToastService} from '@angular-signal-form-design-system/design-system/material/ui-toast/ui-toast.component';
import {UiToggleComponent} from '@angular-signal-form-design-system/design-system/material/ui-toggle/ui-toggle.component';
import {UiTreeSelectComponent} from '@angular-signal-form-design-system/design-system/material/ui-tree-select/ui-tree-select.component';
import {UiVirtualScrollerComponent} from '@angular-signal-form-design-system/design-system/material/ui-virtual-scroller/ui-virtual-scroller.component';
import {IUserData} from '../../data/data';
import {MenuItem} from '@angular-signal-form-design-system/design-system-types/interface/MenuItem';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {DataService} from '../../data/data.service';
import {AutocompleteOptionsService} from '../../data/autocomplete-options.service';
import {DecimalPipe} from '@angular/common';
import {UiTabsComponent} from '@angular-signal-form-design-system/design-system/material/ui-tab/ui-tab.component';
import {injectQuery} from '@tanstack/angular-query-experimental';
import {TimePickerComponent} from '@angular-signal-form-design-system/design-system/custom/time-picker-2/time-picker.component';

@Component({
  selector: 'app-all',
  imports: [
    TabPanel,
    TabView,
    UiAutocompleteComponent,
    UiAvatarComponent,
    UiButtonComponent,
    UiCardComponent,
    UiCheckboxComponent,
    UiCheckboxGroupComponent,
    UiChipComponent,
    UiDatepickerComponent,
    UiDialogComponent,
    UiDividerComponent,
    UiImageComponent,
    UiInputComponent,
    UiMenuComponent,
    UiMessageComponent,
    UiMultiSelectComponent,
    UiInputNumberComponent,
    UiPasswordComponent,
    UiProgressBarComponent,
    UiRadioGroupComponent,
    UiSelectComponent,
    UiSkeletonComponent,
    UiSliderComponent,
    UiSplitButtonComponent,
    UiStepperComponent,
    UiTableComponent,
    UiTextareaComponent,
    UiToastComponent,
    UiToggleComponent,
    UiTreeSelectComponent,
    UiVirtualScrollerComponent,
    DecimalPipe,
    UiTabsComponent,
    TimePickerComponent
  ],
  templateUrl: './all.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './all.component.scss'
})
export class AllComponent {
  private readonly dataService = inject(DataService);
  private readonly autocompleteOptionsService = inject(AutocompleteOptionsService);
  private readonly toastService = inject(UiToastService);

  buttonLoading = signal(false);
  textValue = signal('');
  emailValue = signal('');
  searchValue = signal('');
  phoneValue = signal('');
  urlValue = signal('');
  ageValue = signal<number | null>(null);
  priceValue = signal<number | null>(null);
  percentValue = signal<number | null>(null);
  quantityValue = signal<number | null>(null);
  passwordValue = signal('');
  bioValue = signal('');
  notesValue = signal('');
  editorContent = signal('<p>Hello <strong>World</strong>! This is a rich text editor.</p>');
  selectedCountry = signal<string | null>(null);
  selectedCity = signal<string | null>(null);
  countries = signal([
    {label: 'United States', value: 'us'},
    {label: 'United Kingdom', value: 'uk'},
    {label: 'Canada', value: 'ca'},
    {label: 'Australia', value: 'au'},
    {label: 'Germany', value: 'de'},
    {label: 'France', value: 'fr'},
    {label: 'Japan', value: 'jp'},
    {label: 'India', value: 'in'},
    {label: 'Brazil', value: 'br'},
    {label: 'Mexico', value: 'mx'}
  ]);
  cities = signal([
    {label: 'New York', value: 'ny'},
    {label: 'Los Angeles', value: 'la'},
    {label: 'Chicago', value: 'chi'},
    {label: 'Houston', value: 'hou'},
    {label: 'Phoenix', value: 'phx'}
  ]);
  largeCountryList = signal(
    Array.from({length: 1000}, (_, i) => ({
      label: `Country ${i + 1}`,
      value: `country_${i + 1}`
    }))
  );
  selectedCategories = signal<string[]>([]);
  selectedTags = signal<string[]>([]);
  categories = signal([
    {label: 'Electronics', value: 'electronics'},
    {label: 'Clothing', value: 'clothing'},
    {label: 'Books', value: 'books'},
    {label: 'Sports', value: 'sports'},
    {label: 'Home & Garden', value: 'home'},
    {label: 'Toys', value: 'toys'},
    {label: 'Beauty', value: 'beauty'},
    {label: 'Automotive', value: 'automotive'}
  ]);
  tags = signal([
    {label: 'Featured', value: 'featured'},
    {label: 'New', value: 'new'},
    {label: 'Sale', value: 'sale'},
    {label: 'Popular', value: 'popular'},
    {label: 'Limited', value: 'limited'}
  ]);
  selectedUserControl = new FormControl<UIAutocompleteSelection<IUserData>>(null);
  selectedUsersControl = new FormControl<UIAutocompleteSelection<IUserData>>([]);
  private readonly userSearchTerm = signal('');
  private readonly userOptionsQuery = injectQuery(() => this.autocompleteOptionsService.searchQueryOptions('user', this.userSearchTerm(), 10));
  private readonly staffOptionsQuery = injectQuery(() => this.autocompleteOptionsService.searchQueryOptions('staff', this.userSearchTerm(), 10));
  userOptions = computed(() => this.userOptionsQuery.data() ?? []);
  staffOptions = computed(() => this.staffOptionsQuery.data() ?? []);
  userSearchHint = computed(() => this.userOptionsQuery.isFetching() || this.staffOptionsQuery.isFetching() ? 'Searching users...' : '');
  userSearchError = computed(() => this.userOptionsQuery.isError() || this.staffOptionsQuery.isError() ? 'Unable to load user suggestions' : '');
  acceptTerms = signal(false);
  subscribeNewsletter = signal(false);
  rememberMe = signal(true);
  selectedCheckboxes = signal<string[]>([]);
  selectedFeatures = signal<string[]>([]);
  checkboxOptions = signal<CheckboxOption[]>([
    {label: 'Option A', value: 'a'},
    {label: 'Option B', value: 'b'},
    {label: 'Option C', value: 'c'},
    {label: 'Option D (Disabled)', value: 'd', disabled: true}
  ]);
  featureOptions = signal<CheckboxOption[]>([
    {label: 'Dark Mode', value: 'dark'},
    {label: 'Notifications', value: 'notifications'},
    {label: 'Auto Save', value: 'autosave'},
    {label: 'Analytics', value: 'analytics'}
  ]);
  selectedSize = signal<string>('');
  selectedPriority = signal<string>('');
  selectedPayment = signal<string>('');
  sizeOptions = signal<RadioOption[]>([
    {label: 'Small', value: 'sm'},
    {label: 'Medium', value: 'md'},
    {label: 'Large', value: 'lg'},
    {label: 'Extra Large', value: 'xl'}
  ]);
  priorityOptions = signal<RadioOption[]>([
    {label: 'Low', value: 'low'},
    {label: 'Medium', value: 'medium'},
    {label: 'High', value: 'high'},
    {label: 'Critical', value: 'critical'}
  ]);
  paymentOptions = signal<RadioOption[]>([
    {label: 'Credit Card', value: 'card'},
    {label: 'PayPal', value: 'paypal'},
    {label: 'Bank Transfer', value: 'bank'},
    {label: 'Crypto', value: 'crypto', disabled: true}
  ]);
  darkMode = signal(false);
  notifications = signal(true);
  autoUpdate = signal(false);
  publicProfile = signal(true);
  volumeValue = signal(50);
  brightnessValue = signal(75);
  priceRange = signal<number[]>([20, 80]);
  temperatureValue = signal(22);
  selectedTreeNode = signal<any>(null);
  selectedTreeNodes = signal<any>(null);
  treeNodes = signal([
    {
      key: '0',
      label: 'Documents',
      icon: 'pi pi-folder',
      children: [
        {
          key: '0-0',
          label: 'Work',
          icon: 'pi pi-folder',
          children: [
            {key: '0-0-0', label: 'Reports', icon: 'pi pi-file'},
            {key: '0-0-1', label: 'Presentations', icon: 'pi pi-file'},
            {key: '0-0-2', label: 'Spreadsheets', icon: 'pi pi-file'}
          ]
        },
        {
          key: '0-1',
          label: 'Personal',
          icon: 'pi pi-folder',
          children: [
            {key: '0-1-0', label: 'Photos', icon: 'pi pi-image'},
            {key: '0-1-1', label: 'Videos', icon: 'pi pi-video'}
          ]
        }
      ]
    },
    {
      key: '1',
      label: 'Downloads',
      icon: 'pi pi-folder',
      children: [
        {key: '1-0', label: 'Software', icon: 'pi pi-file'},
        {key: '1-1', label: 'Music', icon: 'pi pi-file'}
      ]
    },
    {
      key: '2',
      label: 'Desktop',
      icon: 'pi pi-folder',
      children: [
        {key: '2-0', label: 'Projects', icon: 'pi pi-folder'},
        {key: '2-1', label: 'Notes.txt', icon: 'pi pi-file'}
      ]
    }
  ]);
  selectedDate = signal<Date | null>(null);
  selectedDateTime = signal<Date | null>(null);
  selectedTime = signal<Date | null>(null);
  customTime24Control = new FormControl<string>('14:30');
  customTime12Control = new FormControl<string>('09:15');
  customSteppedTimeControl = new FormControl<string>('10:00');
  customFilledTimeControl = new FormControl<string>('16:45');
  customUnderlinedTimeControl = new FormControl<string>('08:30');
  customBorderlessTimeControl = new FormControl<string>('12:00');
  requiredTimeControl = new FormControl<string>('', [Validators.required]);
  disabledTimeControl = new FormControl<string>({ value: '18:00', disabled: true });
  dependentStartTime24Control = new FormControl<string>('09:30', [Validators.required]);
  dependentEndTime24Control = new FormControl<string>('10:15', [Validators.required]);
  dependentStartTimeControl = new FormControl<string>('09:30', [Validators.required]);
  dependentEndTimeControl = new FormControl<string>('10:15', [Validators.required]);
  dateRange = signal<Date[]>([]);
  multipleDates = signal<Date[]>([]);
  selectedMonth = signal<Date | null>(null);
  selectedYear = signal<Date | null>(null);
  today = signal(new Date());
  private readonly usersTableQuery = injectQuery(() => this.dataService.usersQueryOptions({page: 1, pageSize: 100}));
  tableData = computed(() => this.usersTableQuery.data()?.items ?? []);
  tableTotalRecords = computed(() => this.usersTableQuery.data()?.totalRecords ?? 0);
  tableLoading = computed(() => this.usersTableQuery.isLoading() || this.usersTableQuery.isFetching());
  tableError = computed(() => this.usersTableQuery.isError() ? 'Unable to load table data' : '');
  selectedTableRows = signal<IUserData[]>([]);
  tableColumns = signal<TableColumn[]>([
    {field: 'avatar', header: '', type: 'avatar', width: '60px', sortable: false, filterable: false},
    {field: 'firstName', header: 'First Name', sortable: true, filterable: true},
    {field: 'lastName', header: 'Last Name', sortable: true, filterable: true},
    {field: 'email', header: 'Email', sortable: true, filterable: true},
    {field: 'department', header: 'Department', sortable: true, filterable: true},
    {field: 'role', header: 'Role', sortable: true},
    {field: 'status', header: 'Status', type: 'status', sortable: true},
    {field: 'salary', header: 'Salary', type: 'currency', align: 'right', sortable: true},
    {field: 'joinDate', header: 'Join Date', type: 'date', sortable: true},
    {field: 'actions', header: 'Actions', type: 'actions', width: '130px', sortable: false, filterable: false}
  ]);
  private readonly baseTableConfig: TableConfig = {
    paginator: true,
    rows: 10,
    rowsPerPageOptions: [5, 10, 25, 50],
    globalFilter: true,
    exportable: true,
    stripedRows: true,
    selectionMode: 'multiple',
    scrollable: true,
    scrollHeight: '450px'
  };
  tableConfig = computed<TableConfig>(() => ({
    ...this.baseTableConfig,
    loading: this.tableLoading()
  }));
  virtualItems = signal<any[]>(
    Array.from({length: 10000}, (_, i) => ({
      id: i + 1,
      name: `Item ${i + 1}`,
      description: `This is the description for item ${i + 1}`
    }))
  );
  profileMenuItems = signal<MenuItem[]>([
    {label: 'Profile', icon: 'pi pi-user'},
    {label: 'Settings', icon: 'pi pi-cog'},
    {label: 'Messages', icon: 'pi pi-envelope', badge: '3'},
    {separator: true},
    {label: 'Logout', icon: 'pi pi-sign-out'}
  ]);
  stepperItems = signal<any>([
    {label: 'Personal Info', icon: 'pi pi-user'},
    {label: 'Address', icon: 'pi pi-map-marker'},
    {label: 'Account', icon: 'pi pi-lock'},
    {label: 'Confirmation', icon: 'pi pi-check'}
  ]);
  activeStep = signal(0);
  stepperFirstName = signal('');
  stepperLastName = signal('');
  stepperEmail = signal('');
  stepperAddress = signal('');
  stepperCity = signal('');
  stepperZipCode = signal('');
  stepperUsername = signal('');
  stepperPassword = signal('');
  avatarImages = signal([
    'https://randomuser.me/api/portraits/men/1.jpg',
    'https://randomuser.me/api/portraits/women/2.jpg',
    'https://randomuser.me/api/portraits/men/3.jpg',
    'https://randomuser.me/api/portraits/women/4.jpg',
    'https://randomuser.me/api/portraits/men/5.jpg'
  ]);
  sampleImages = signal([
    'https://picsum.photos/400/300?random=1',
    'https://picsum.photos/400/300?random=2',
    'https://picsum.photos/400/300?random=3',
    'https://picsum.photos/600/400?random=4'
  ]);
  downloadProgress = signal(65);
  uploadProgress = signal(45);
  processingProgress = signal(80);
  techChips = signal([
    {label: 'Angular', severity: 'danger' as const, icon: 'pi pi-code'},
    {label: 'TypeScript', severity: 'info' as const, icon: 'pi pi-code'},
    {label: 'Material', severity: 'success' as const, icon: 'pi pi-prime'},
    {label: 'Signals', severity: 'warn' as const, icon: 'pi pi-bolt'},
    {label: 'RxJS', severity: 'secondary' as const, icon: 'pi pi-sync'}
  ]);
  statusChips = signal([
    {label: 'Active', severity: 'success' as const},
    {label: 'Pending', severity: 'warn' as const},
    {label: 'Inactive', severity: 'danger' as const},
    {label: 'Draft', severity: 'secondary' as const}
  ]);
  showBasicDialog = signal(false);
  showFormDialog = signal(false);
  showConfirmDialog = signal(false);
  showFullscreenDialog = signal(false);
  dialogLoading = signal(false);
  dialogName = signal('');
  dialogEmail = signal('');
  reactiveForm = new FormGroup({
    firstName: new FormControl('', [Validators.required, Validators.minLength(2)]),
    lastName: new FormControl('', [Validators.required, Validators.minLength(2)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    phone: new FormControl(''),
    password: new FormControl('', [Validators.required, Validators.minLength(8)]),
    confirmPassword: new FormControl('', [Validators.required]),
    age: new FormControl<number | null>(null, [Validators.required, Validators.min(18), Validators.max(120)]),
    salary: new FormControl<number | null>(null),
    bio: new FormControl('', [Validators.maxLength(500)]),
    country: new FormControl('', [Validators.required]),
    categories: new FormControl<string[]>([], [Validators.required]),
    birthDate: new FormControl<Date | null>(null, [Validators.required]),
    startDate: new FormControl<Date | null>(null),
    acceptTerms: new FormControl(false, [Validators.requiredTrue]),
    newsletter: new FormControl(false),
    priority: new FormControl('', [Validators.required]),
    volume: new FormControl(50),
    referralUser: new FormControl<IUserData | null>(null)
  });
  modelFirstName = signal('');
  modelLastName = signal('');
  modelEmail = signal('');
  modelPhone = signal('');
  modelPassword = signal('');
  modelAge = signal<number | null>(null);
  modelSalary = signal<number | null>(null);
  modelBio = signal('');
  modelCountry = signal<string | null>(null);
  modelCategories = signal<string[]>([]);
  modelBirthDate = signal<Date | null>(null);
  modelAcceptTerms = signal(false);
  modelNewsletter = signal(true);
  modelPriority = signal('');
  modelVolume = signal(50);
  modelReferralUser = signal<IUserData | null>(null);
  formSummary = computed(() => ({
    reactive: {
      valid: this.reactiveForm.valid,
      values: this.reactiveForm.value
    },
    model: {
      firstName: this.modelFirstName(),
      lastName: this.modelLastName(),
      email: this.modelEmail(),
      country: this.modelCountry(),
      categories: this.modelCategories(),
      birthDate: this.modelBirthDate()
    }
  }));

  get dependentMinTime(): string {
    return this.dependentStartTimeControl.value ?? '';
  }

  activeTab = signal(0);

  tabs = signal([
    { label: 'Overview', value: 0 },
    { label: 'Profile', value: 1 },
    { label: 'Settings', value: 2 },
    { label: 'Disabled', value: 3, disabled: true }
  ]);

  splitButtonItems = signal<MenuItem[]>([
    {label: 'Update', icon: 'pi pi-refresh', command: () => this.toastService.info('Update', 'Data updated')},
    {label: 'Delete', icon: 'pi pi-trash', command: () => this.toastService.warn('Delete', 'Item deleted')},
    {separator: true},
    {label: 'Export', icon: 'pi pi-download', command: () => this.toastService.success('Export', 'Data exported')}
  ]);
  menuItems = signal<MenuItem[]>([
    {label: 'New', icon: 'pi pi-plus', command: () => this.toastService.info('New', 'Create new item')},
    {label: 'Open', icon: 'pi pi-folder-open'},
    {label: 'Save', icon: 'pi pi-save'},
    {separator: true},
    {label: 'Settings', icon: 'pi pi-cog'},
    {label: 'Help', icon: 'pi pi-question-circle'},
    {separator: true},
    {label: 'Logout', icon: 'pi pi-sign-out', command: () => this.toastService.warn('Logout', 'Logging out...')}
  ]);

  onButtonClick(type: string): void {
    this.toastService.success('Button Clicked', `You clicked the ${type} button`);
  }

  simulateLoading(): void {
    this.buttonLoading.set(true);
    setTimeout(() => {
      this.buttonLoading.set(false);
      this.toastService.success('Complete', 'Loading finished!');
    }, 2000);
  }


  searchUsers(query: string): void {
    this.userSearchTerm.set(query);
  }

  onUserSelect(option: UIAutocompleteOption): void {
    const user = option.data as IUserData | undefined;
    this.toastService.info('User Selected', user ? `${user.firstName} ${user.lastName}` : String(option.value));
  }


  onTableAction(event: { action: string; row: IUserData }): void {
    const {action, row} = event;
    switch (action) {
      case 'view':
        this.toastService.info('View', `Viewing ${row.firstName} ${row.lastName}`);
        break;
      case 'edit':
        this.toastService.info('Edit', `Editing ${row.firstName} ${row.lastName}`);
        break;
      case 'delete':
        this.toastService.warn('Delete', `Deleting ${row.firstName} ${row.lastName}`);
        break;
    }
  }

  onTableExport(): void {
    this.toastService.success('Export', 'Data exported successfully');
  }


  onStepChange(step: number): void {
    this.toastService.info('Step Changed', `Now on step ${step + 1}`);
  }

  onStepperComplete(): void {
    this.toastService.success('Complete', 'Registration completed successfully!');

    this.activeStep.set(0);
    this.stepperFirstName.set('');
    this.stepperLastName.set('');
    this.stepperEmail.set('');
    this.stepperAddress.set('');
    this.stepperCity.set('');
    this.stepperZipCode.set('');
    this.stepperUsername.set('');
    this.stepperPassword.set('');
  }


  openBasicDialog(): void {
    this.showBasicDialog.set(true);
  }

  openFormDialog(): void {
    this.dialogName.set('');
    this.dialogEmail.set('');
    this.showFormDialog.set(true);
  }

  openConfirmDialog(): void {
    this.showConfirmDialog.set(true);
  }

  openFullscreenDialog(): void {
    this.showFullscreenDialog.set(true);
  }

  onConfirmDialogConfirm(): void {
    this.dialogLoading.set(true);
    setTimeout(() => {
      this.dialogLoading.set(false);
      this.showConfirmDialog.set(false);
      this.toastService.success('Confirmed', 'Action confirmed successfully!');
    }, 1500);
  }

  onFormDialogSave(): void {
    if (this.dialogName() && this.dialogEmail()) {
      this.toastService.success('Saved', `Saved: ${this.dialogName()} - ${this.dialogEmail()}`);
      this.showFormDialog.set(false);
    } else {
      this.toastService.error('Error', 'Please fill all fields');
    }
  }


  removeChip(chips: any[], index: number): void {
    const newChips = chips.filter((_, i) => i !== index);
    if (chips === this.techChips()) {
      this.techChips.set(newChips);
    }
  }


  showToast(severity: 'success' | 'info' | 'warn' | 'error'): void {
    this.toastService.show({
      severity,
      summary: severity.charAt(0).toUpperCase() + severity.slice(1),
      detail: `This is a ${severity} message`,
      life: 3000
    });
  }


  onReactiveFormSubmit(): void {
    if (this.reactiveForm.valid) {
      console.log('Reactive Form Values:', this.reactiveForm.value);
      this.toastService.success('Form Submitted', 'Reactive form submitted successfully!');
    } else {
      this.reactiveForm.markAllAsTouched();
      this.toastService.error('Validation Error', 'Please fix the form errors');
    }
  }

  resetReactiveForm(): void {
    this.reactiveForm.reset();
    this.toastService.info('Form Reset', 'Form has been reset');
  }

  onModelFormSubmit(): void {
    const formData = {
      firstName: this.modelFirstName(),
      lastName: this.modelLastName(),
      email: this.modelEmail(),
      phone: this.modelPhone(),
      age: this.modelAge(),
      salary: this.modelSalary(),
      bio: this.modelBio(),
      country: this.modelCountry(),
      categories: this.modelCategories(),
      birthDate: this.modelBirthDate(),
      acceptTerms: this.modelAcceptTerms(),
      newsletter: this.modelNewsletter(),
      priority: this.modelPriority(),
      volume: this.modelVolume(),
      referralUser: this.modelReferralUser()
    };
    console.log('Model Form Values:', formData);
    this.toastService.success('Form Submitted', 'Model form submitted successfully!');
  }

  resetModelForm(): void {
    this.modelFirstName.set('');
    this.modelLastName.set('');
    this.modelEmail.set('');
    this.modelPhone.set('');
    this.modelPassword.set('');
    this.modelAge.set(null);
    this.modelSalary.set(null);
    this.modelBio.set('');
    this.modelCountry.set(null);
    this.modelCategories.set([]);
    this.modelBirthDate.set(null);
    this.modelAcceptTerms.set(false);
    this.modelNewsletter.set(true);
    this.modelPriority.set('');
    this.modelVolume.set(50);
    this.modelReferralUser.set(null);
    this.toastService.info('Form Reset', 'Form has been reset');
  }
}

