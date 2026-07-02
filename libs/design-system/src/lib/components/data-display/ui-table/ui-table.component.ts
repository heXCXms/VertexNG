import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { BaseComponent } from '../../../base/base-component';
import { DesignSystemI18nService } from '../../../i18n/design-system-i18n.service';

import { UiTableState } from './ui-table.types';
import { UiTableColumn } from './ui-table.types';

@Component({
  selector: 'ui-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-table.component.html',
  styleUrl: './ui-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiTableComponent extends BaseComponent {
  protected readonly i18n = inject(DesignSystemI18nService);

  readonly labelKey = input('');
  readonly icon = input('');
  readonly ariaLabelKey = input('');
  readonly columns = input<readonly UiTableColumn[]>([]);
  readonly rows = input<readonly Record<string, unknown>[]>([]);
  readonly emptyKey = input('data.empty');

  readonly state = computed<UiTableState>(() => ({
    disabled: this.disabled(),
    loading: this.loading(),
    classes: this.hostClasses()
  }));

  cellValue(row: Record<string, unknown>, field: string): string {
    const value = row[field];
    return value == null ? '' : String(value);
  }
}
