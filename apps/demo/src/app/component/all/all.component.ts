import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { UiIconComponent } from '@vertexng/design-system/material/data-display/ui-icon/ui-icon.component';

interface DocsNavItem {
  label: string;
  route: string;
  exact?: boolean;
}

interface DocsNavGroup {
  label: string;
  items: DocsNavItem[];
}

@Component({
  selector: 'app-all',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, UiIconComponent],
  templateUrl: './all.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './all.component.scss'
})
export class AllComponent {
  protected readonly overview: DocsNavItem = {
    label: 'Overview',
    route: '/design-system/overview',
    exact: true
  };

  protected readonly navGroups: DocsNavGroup[] = [
    {
      label: 'Actions',
      items: [
        { label: 'Button', route: '/design-system/components/actions/button' },
        { label: 'Split Button', route: '/design-system/components/actions/split-button' }
      ]
    },
    {
      label: 'Forms',
      items: [
        { label: 'Input', route: '/design-system/components/forms/input' },
        { label: 'Key Filter', route: '/design-system/components/forms/key-filter' },
        { label: 'Input Mask', route: '/design-system/components/forms/mask' },
        { label: 'Phone Input', route: '/design-system/components/forms/phone-input' },
        { label: 'OTP', route: '/design-system/components/forms/otp' },
        { label: 'Number', route: '/design-system/components/forms/number' },
        { label: 'Password', route: '/design-system/components/forms/password' },
        { label: 'Select', route: '/design-system/components/forms/select' },
        { label: 'Dropdown', route: '/design-system/components/forms/dropdown' },
        { label: 'Multi Select', route: '/design-system/components/forms/multi-select' },
        { label: 'Tree Select', route: '/design-system/components/forms/tree-select' },
        { label: 'Autocomplete', route: '/design-system/components/forms/autocomplete' },
        { label: 'Checkbox', route: '/design-system/components/forms/checkbox' },
        { label: 'Radio', route: '/design-system/components/forms/radio' },
        { label: 'Toggle', route: '/design-system/components/forms/toggle' },
        { label: 'Slider', route: '/design-system/components/forms/slider' },
        { label: 'Datepicker', route: '/design-system/components/forms/datepicker' },
        { label: 'Date Range', route: '/design-system/components/forms/date-range' },
        { label: 'Color Picker', route: '/design-system/components/forms/color-picker' },
        { label: 'Select Search', route: '/design-system/components/forms/select-search' },
        { label: 'Time Picker', route: '/design-system/components/forms/time-picker' },
        { label: 'Textarea', route: '/design-system/components/forms/textarea' },
        { label: 'Editor', route: '/design-system/components/forms/editor' },
        { label: 'File Upload', route: '/design-system/components/forms/file-upload' },
        { label: 'Filter', route: '/design-system/components/forms/filter' },
        { label: 'Segmented Control', route: '/design-system/components/forms/segmented-control' },
        { label: 'Rating', route: '/design-system/components/forms/rating' },
        { label: 'Signature', route: '/design-system/components/forms/signature' },
        { label: 'Date Time Range', route: '/design-system/components/forms/date-time-range' },
        { label: 'Transfer List', route: '/design-system/components/forms/transfer-list' }
      ]
    },
    {
      label: 'Data Display',
      items: [
        { label: 'Icon', route: '/design-system/components/data-display/icon' },
        { label: 'Image', route: '/design-system/components/data-display/image' },
        { label: 'Gallery', route: '/design-system/components/data-display/gallery' },
        { label: 'Avatar', route: '/design-system/components/data-display/avatar' },
        { label: 'Chip', route: '/design-system/components/data-display/chip' },
        { label: 'Table', route: '/design-system/components/data-display/table' },
        { label: 'Badge', route: '/design-system/components/data-display/badge' },
        { label: 'Empty State', route: '/design-system/components/data-display/empty-state' },
        { label: 'List', route: '/design-system/components/data-display/list' },
        { label: 'Tree', route: '/design-system/components/data-display/tree' }
      ]
    },
    {
      label: 'Feedback',
      items: [
        { label: 'Message', route: '/design-system/components/feedback/message' },
        { label: 'Toast', route: '/design-system/components/feedback/toast' },
        { label: 'Progress Bar', route: '/design-system/components/feedback/progress-bar' },
        { label: 'Skeleton', route: '/design-system/components/feedback/skeleton' },
        { label: 'Spinner', route: '/design-system/components/feedback/spinner' },
        { label: 'Loading Overlay', route: '/design-system/components/feedback/loading-overlay' },
        { label: 'Inline Banner', route: '/design-system/components/feedback/inline-banner' }
      ]
    },
    {
      label: 'Navigation',
      items: [
        { label: 'Breadcrumb', route: '/design-system/components/navigation/breadcrumb' },
        { label: 'Paginator', route: '/design-system/components/navigation/paginator' }
      ]
    },
    {
      label: 'Layout',
      items: [
        { label: 'Layout', route: '/design-system/components/layout/structure' },
        { label: 'Accordion', route: '/design-system/components/layout/accordion' }
      ]
    },
    {
      label: 'Overlays',
      items: [
        { label: 'Menu', route: '/design-system/components/overlays/menu' },
        { label: 'Dialog', route: '/design-system/components/overlays/dialog' },
        { label: 'Popover', route: '/design-system/components/overlays/popover' },
        { label: 'Drawer', route: '/design-system/components/overlays/drawer' },
        { label: 'Tooltip', route: '/design-system/components/overlays/tooltip' },
        { label: 'Confirm', route: '/design-system/components/overlays/confirm' }
      ]
    }
  ];

  protected readonly componentCount = this.navGroups.reduce((count, group) => count + group.items.length, 0);
}
