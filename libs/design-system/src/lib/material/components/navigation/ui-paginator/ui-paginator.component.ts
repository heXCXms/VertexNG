import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';

@Component({
  selector: 'ui-paginator',
  standalone: true,
  imports: [MatPaginatorModule],
  templateUrl: './ui-paginator.component.html',
  styleUrl: './ui-paginator.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiPaginatorComponent {
  length = input(0);
  pageIndex = input(0);
  pageSize = input(10);
  pageSizeOptions = input<number[]>([10, 25, 50]);
  hidePageSize = input(false);
  showFirstLastButtons = input(true);
  disabled = input(false);
  ariaLabel = input('Pagination');
  page = output<PageEvent>();
}
