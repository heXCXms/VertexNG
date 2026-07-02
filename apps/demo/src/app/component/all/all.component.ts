import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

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
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './all.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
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
        { label: 'Text Inputs', route: '/design-system/components/forms/text-inputs' },
        { label: 'Number & Password', route: '/design-system/components/forms/number-password' },
        { label: 'Selects', route: '/design-system/components/forms/selects' },
        { label: 'Autocomplete', route: '/design-system/components/forms/autocomplete' },
        { label: 'Choice Controls', route: '/design-system/components/forms/choice-controls' },
        { label: 'Date & Time', route: '/design-system/components/forms/date-time' },
        { label: 'Textarea & Editor', route: '/design-system/components/forms/textarea-editor' }
      ]
    },
    {
      label: 'Data Display',
      items: [
        { label: 'Avatar & Chips', route: '/design-system/components/data-display/avatar-chips' },
        { label: 'Table', route: '/design-system/components/data-display/table' }
      ]
    },
    {
      label: 'Feedback',
      items: [
        { label: 'Message, Progress, Skeleton', route: '/design-system/components/feedback/status' }
      ]
    },
    {
      label: 'Layout & Overlays',
      items: [
        { label: 'Layout', route: '/design-system/components/layout/structure' },
        { label: 'Overlays', route: '/design-system/components/overlays/basic' }
      ]
    }
  ];
}
