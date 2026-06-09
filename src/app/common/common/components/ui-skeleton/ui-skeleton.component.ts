import { Component, input, ChangeDetectionStrategy } from '@angular/core';

import { SkeletonModule } from 'primeng/skeleton';

export type SkeletonShape = 'rectangle' | 'circle' | 'square';
export type SkeletonAnimation = 'wave' | 'none';

@Component({
  selector: 'ui-skeleton',
  standalone: true,
  imports: [SkeletonModule],
  templateUrl: './ui-skeleton.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-skeleton.component.scss'
})
export class UiSkeletonComponent {
  // Basic
  variant = input<'default' | 'text' | 'card' | 'avatar' | 'table' | 'list'>('default');
  width = input<string>('100%');
  height = input<string>('1rem');
  size = input<string>('');
  shape = input<SkeletonShape>('rectangle');
  animation = input<SkeletonAnimation>('wave');
  styleClass = input<string>('');

  // Text variant
  lines = input<number[]>([1, 2, 3]);
  lastLineWidth = input<string>('60%');

  // Card variant
  cardWidth = input<string>('300px');
  cardImageHeight = input<string>('150px');

  // Avatar variant
  avatarSize = input<string>('3rem');

  // Table variant
  tableRows = input<number[]>([1, 2, 3, 4, 5]);
  tableCols = input<number[]>([1, 2, 3, 4]);

  // List variant
  listItems = input<number[]>([1, 2, 3, 4]);
  showListIcon = input<boolean>(true);
}
