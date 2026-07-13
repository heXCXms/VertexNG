import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, HostListener, computed, effect, inject, signal, viewChild } from '@angular/core';
import { UiToastService } from '@vertexng/design-system/material/feedback/ui-toast/ui-toast.component';
import { UiIconComponent } from '@vertexng/design-system/material/data-display/ui-icon/ui-icon.component';
import { Router, RouterOutlet } from '@angular/router';

interface AppSearchItem {
  label: string;
  group: string;
  route: string;
  keywords: string;
}

type AppTheme = 'light' | 'graphite' | 'midnight';

const APP_THEMES: readonly AppTheme[] = ['light', 'graphite', 'midnight'];

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    UiIconComponent
  ],
  providers: [UiToastService],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './app.component.scss'
})
export class AppComponent {
  private readonly themeStorageKey = 'vertexng-theme';
  private readonly legacyThemeStorageKey = 'axiom-ui-theme';
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  protected readonly theme = signal<AppTheme>(this.readThemePreference());
  protected readonly searchOpen = signal(false);
  protected readonly searchQuery = signal('');
  protected readonly activeSearchIndex = signal(0);
  protected readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  private readonly searchFocusEffect = effect(() => {
    if (this.searchOpen()) {
      this.searchInput()?.nativeElement.focus();
    }
  });

  constructor() {
    this.applyTheme(this.theme());
  }

  protected readonly themeOptions: readonly { value: AppTheme; label: string; icon: string }[] = [
    { value: 'light', label: 'Light', icon: 'sun' },
    { value: 'graphite', label: 'Graphite', icon: 'circle' },
    { value: 'midnight', label: 'Midnight', icon: 'moon' }
  ];
  protected readonly searchItems: AppSearchItem[] = [
    { label: 'Overview', group: 'Design System', route: '/design-system/overview', keywords: 'home foundations tokens routes qa' },
    { label: 'Button', group: 'Actions', route: '/design-system/components/actions/button', keywords: 'action command severity icon loading badge' },
    { label: 'Split Button', group: 'Actions', route: '/design-system/components/actions/split-button', keywords: 'menu action dropdown command' },
    { label: 'Input', group: 'Forms', route: '/design-system/components/forms/input', keywords: 'text mask keyfilter telephone email' },
    { label: 'Key Filter', group: 'Forms', route: '/design-system/components/forms/key-filter', keywords: 'filter input character numeric regex' },
    { label: 'Input Mask', group: 'Forms', route: '/design-system/components/forms/mask', keywords: 'mask formatted telephone pattern' },
    { label: 'Phone Input', group: 'Forms', route: '/design-system/components/forms/phone-input', keywords: 'international mobile country calling code e164 validation' },
    { label: 'OTP', group: 'Forms', route: '/design-system/components/forms/otp', keywords: 'one time password passcode verification' },
    { label: 'Number', group: 'Forms', route: '/design-system/components/forms/number', keywords: 'numeric currency decimal stepper' },
    { label: 'Password', group: 'Forms', route: '/design-system/components/forms/password', keywords: 'password strength feedback visibility' },
    { label: 'Select', group: 'Forms', route: '/design-system/components/forms/select', keywords: 'select option filter virtual' },
    { label: 'Dropdown', group: 'Forms', route: '/design-system/components/forms/dropdown', keywords: 'dropdown multiple chip option' },
    { label: 'Multi Select', group: 'Forms', route: '/design-system/components/forms/multi-select', keywords: 'multiple chips filter limit' },
    { label: 'Tree Select', group: 'Forms', route: '/design-system/components/forms/tree-select', keywords: 'tree hierarchy nodes' },
    { label: 'Autocomplete', group: 'Forms', route: '/design-system/components/forms/autocomplete', keywords: 'typeahead suggestions chips' },
    { label: 'Checkbox', group: 'Forms', route: '/design-system/components/forms/checkbox', keywords: 'choice boolean group' },
    { label: 'Radio', group: 'Forms', route: '/design-system/components/forms/radio', keywords: 'choice group option' },
    { label: 'Toggle', group: 'Forms', route: '/design-system/components/forms/toggle', keywords: 'switch boolean' },
    { label: 'Slider', group: 'Forms', route: '/design-system/components/forms/slider', keywords: 'range numeric marks' },
    { label: 'Datepicker', group: 'Forms', route: '/design-system/components/forms/datepicker', keywords: 'date calendar' },
    { label: 'Time Picker', group: 'Forms', route: '/design-system/components/forms/time-picker', keywords: 'time clock hours minutes' },
    { label: 'Textarea', group: 'Forms', route: '/design-system/components/forms/textarea', keywords: 'multiline notes' },
    { label: 'Editor', group: 'Forms', route: '/design-system/components/forms/editor', keywords: 'rich text formatting' },
    { label: 'File Upload', group: 'Forms', route: '/design-system/components/forms/file-upload', keywords: 'filepond upload image crop pdf avatar' },
    { label: 'Icon', group: 'Data Display', route: '/design-system/components/data-display/icon', keywords: 'symbol prime icon' },
    { label: 'Image', group: 'Data Display', route: '/design-system/components/data-display/image', keywords: 'media preview picture' },
    { label: 'Gallery', group: 'Data Display', route: '/design-system/components/data-display/gallery', keywords: 'carousel media thumbnail' },
    { label: 'Avatar', group: 'Data Display', route: '/design-system/components/data-display/avatar', keywords: 'identity profile initials' },
    { label: 'Chip', group: 'Data Display', route: '/design-system/components/data-display/chip', keywords: 'tag status removable' },
    { label: 'Table', group: 'Data Display', route: '/design-system/components/data-display/table', keywords: 'grid datatable primeng virtual scroll filter sort' },
    { label: 'Message', group: 'Feedback', route: '/design-system/components/feedback/message', keywords: 'inline status alert' },
    { label: 'Toast', group: 'Feedback', route: '/design-system/components/feedback/toast', keywords: 'notification transient service' },
    { label: 'Progress Bar', group: 'Feedback', route: '/design-system/components/feedback/progress-bar', keywords: 'loading determinate buffer' },
    { label: 'Skeleton', group: 'Feedback', route: '/design-system/components/feedback/skeleton', keywords: 'loading placeholder' },
    { label: 'Layout', group: 'Layout', route: '/design-system/components/layout/structure', keywords: 'card divider tabs stepper splitter' },
    { label: 'Menu', group: 'Overlays', route: '/design-system/components/overlays/menu', keywords: 'actions popup' },
    { label: 'Dialog', group: 'Overlays', route: '/design-system/components/overlays/dialog', keywords: 'modal confirmation' },
    { label: 'Popover', group: 'Overlays', route: '/design-system/components/overlays/popover', keywords: 'floating details' },
    { label: 'Drawer', group: 'Overlays', route: '/design-system/components/overlays/drawer', keywords: 'side panel overlay' },
    { label: 'Segmented Control', group: 'Forms', route: '/design-system/components/forms/segmented-control', keywords: 'tabs compact single selection' },
    { label: 'Rating', group: 'Forms', route: '/design-system/components/forms/rating', keywords: 'stars score feedback' },
    { label: 'Signature', group: 'Forms', route: '/design-system/components/forms/signature', keywords: 'draw canvas sign' },
    { label: 'Date Time Range', group: 'Forms', route: '/design-system/components/forms/date-time-range', keywords: 'calendar interval hours minutes' },
    { label: 'Transfer List', group: 'Forms', route: '/design-system/components/forms/transfer-list', keywords: 'picklist move assign' },
    { label: 'Badge', group: 'Data Display', route: '/design-system/components/data-display/badge', keywords: 'tag status semantic dot' },
    { label: 'Empty State', group: 'Data Display', route: '/design-system/components/data-display/empty-state', keywords: 'no data blank action' },
    { label: 'List', group: 'Data Display', route: '/design-system/components/data-display/list', keywords: 'records listbox selection' },
    { label: 'Tree', group: 'Data Display', route: '/design-system/components/data-display/tree', keywords: 'hierarchy expandable nodes' },
    { label: 'Spinner', group: 'Feedback', route: '/design-system/components/feedback/spinner', keywords: 'loading progress busy' },
    { label: 'Loading Overlay', group: 'Feedback', route: '/design-system/components/feedback/loading-overlay', keywords: 'busy mask progress' },
    { label: 'Inline Banner', group: 'Feedback', route: '/design-system/components/feedback/inline-banner', keywords: 'alert notice action' },
    { label: 'Breadcrumb', group: 'Navigation', route: '/design-system/components/navigation/breadcrumb', keywords: 'path hierarchy current page' },
    { label: 'Paginator', group: 'Navigation', route: '/design-system/components/navigation/paginator', keywords: 'paging page size records' },
    { label: 'Accordion', group: 'Layout', route: '/design-system/components/layout/accordion', keywords: 'expand collapse disclosure panels' },
    { label: 'Tooltip', group: 'Overlays', route: '/design-system/components/overlays/tooltip', keywords: 'hint hover focus label' },
    { label: 'Confirm', group: 'Overlays', route: '/design-system/components/overlays/confirm', keywords: 'dialog destructive verify action' }
  ];

  protected readonly filteredSearchItems = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    if (!query) {
      return this.searchItems;
    }

    return this.searchItems.filter(item => (
      item.label.toLowerCase().includes(query) ||
      item.group.toLowerCase().includes(query) ||
      item.keywords.includes(query)
    ));
  });

  protected setTheme(theme: AppTheme): void {
    if (theme === this.theme()) {
      return;
    }
    this.theme.set(theme);
    this.applyTheme(theme);
    this.writeThemePreference(theme);
  }
  protected openSearch(): void {
    this.searchOpen.set(true);
    this.activeSearchIndex.set(0);
  }

  protected closeSearch(): void {
    this.searchOpen.set(false);
    this.searchQuery.set('');
    this.activeSearchIndex.set(0);
  }

  protected updateSearchQuery(event: Event): void {
    const value = event.target instanceof HTMLInputElement ? event.target.value : '';
    this.searchQuery.set(value);
    this.activeSearchIndex.set(0);
  }

  protected moveSearchSelection(direction: 1 | -1): void {
    const items = this.filteredSearchItems();
    if (!items.length) {
      return;
    }

    this.activeSearchIndex.update(index => (index + direction + items.length) % items.length);
  }

  protected chooseActiveSearchItem(): void {
    const item = this.filteredSearchItems()[this.activeSearchIndex()];
    if (item) {
      this.navigateToSearchItem(item);
    }
  }

  protected navigateToSearchItem(item: AppSearchItem): void {
    void this.router.navigateByUrl(item.route);
    this.closeSearch();
  }

  private readThemePreference(): AppTheme {
    try {
      const storage = this.document.defaultView?.localStorage;
      const stored = storage?.getItem(this.themeStorageKey) ?? storage?.getItem(this.legacyThemeStorageKey);
      return APP_THEMES.includes(stored as AppTheme) ? stored as AppTheme : 'graphite';
    } catch {
      return 'graphite';
    }
  }

  private writeThemePreference(theme: AppTheme): void {
    try {
      const storage = this.document.defaultView?.localStorage;
      storage?.setItem(this.themeStorageKey, theme);
      storage?.removeItem(this.legacyThemeStorageKey);
    } catch {
      // Theme persistence is optional when storage is unavailable.
    }
  }

  private applyTheme(theme: AppTheme): void {
    const root = this.document.documentElement;
    root.dataset['theme'] = theme;
    root.classList.toggle('dark', theme !== 'light');
  }


  @HostListener('document:keydown', ['$event'])
  protected handleDocumentKeydown(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.openSearch();
      return;
    }

    if (event.key === 'Escape' && this.searchOpen()) {
      event.preventDefault();
      this.closeSearch();
    }
  }
}
