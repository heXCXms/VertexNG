import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';

export interface UiBreadcrumbItem {
  label: string;
  url?: string;
  icon?: string;
  disabled?: boolean;
}

@Component({
  selector: 'ui-breadcrumb',
  standalone: true,
  imports: [UiIconComponent],
  template: `<nav class="ui-breadcrumb" [attr.aria-label]="ariaLabel()"><ol>@for(item of items();track item.label;let last=$last){<li>@if(item.url&&!last&&!item.disabled){<a [href]="item.url" (click)="select($event,item)">@if(item.icon){<ui-icon [name]="item.icon" size="small" />}<span>{{item.label}}</span></a>}@else{<span [attr.aria-current]="last?'page':null" [attr.aria-disabled]="item.disabled||null">@if(item.icon){<ui-icon [name]="item.icon" size="small" />}{{item.label}}</span>}@if(!last){<ui-icon class="ui-breadcrumb-separator" name="chevron-right" size="small" />}</li>}</ol></nav>`,
  styleUrl: './ui-breadcrumb.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiBreadcrumbComponent {
  items = input.required<readonly UiBreadcrumbItem[]>();
  ariaLabel = input('Breadcrumb');
  itemSelect = output<UiBreadcrumbItem>();
  protected select(event: MouseEvent,item: UiBreadcrumbItem): void { if(item.disabled){event.preventDefault();return;} this.itemSelect.emit(item); }
}
