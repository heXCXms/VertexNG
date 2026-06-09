import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SkeletonModule } from 'primeng/skeleton';

export type SkeletonShape = 'rectangle' | 'circle' | 'square';
export type SkeletonAnimation = 'wave' | 'none';

@Component({
  selector: 'ui-skeleton',
  standalone: true,
  imports: [CommonModule, SkeletonModule],
  template: `
    @switch (variant()) {
      @case ('text') {
        <div class="ui-skeleton-text">
          @for (_ of lines(); track $index) {
            <p-skeleton
              [width]="$index === lines().length - 1 && lastLineWidth() ? lastLineWidth() : width()"
              [height]="height()"
              [animation]="animation()"
              [styleClass]="styleClass()"
            />
          }
        </div>
      }
      @case ('card') {
        <div class="ui-skeleton-card" [style.width]="cardWidth()">
          <p-skeleton width="100%" [height]="cardImageHeight()" [animation]="animation()" />
          <div class="ui-skeleton-card-content">
            <p-skeleton width="60%" height="1.5rem" [animation]="animation()" />
            <p-skeleton width="100%" height="1rem" [animation]="animation()" />
            <p-skeleton width="80%" height="1rem" [animation]="animation()" />
          </div>
        </div>
      }
      @case ('avatar') {
        <div class="ui-skeleton-avatar-row">
          <p-skeleton shape="circle" [size]="avatarSize()" [animation]="animation()" />
          <div class="ui-skeleton-avatar-text">
            <p-skeleton width="8rem" height="1rem" [animation]="animation()" />
            <p-skeleton width="5rem" height="0.875rem" [animation]="animation()" />
          </div>
        </div>
      }
      @case ('table') {
        <div class="ui-skeleton-table">
          @for (_ of tableRows(); track $index) {
            <div class="ui-skeleton-table-row">
              @for (_ of tableCols(); track $index) {
                <p-skeleton [width]="'100%'" height="1rem" [animation]="animation()" />
              }
            </div>
          }
        </div>
      }
      @case ('list') {
        <div class="ui-skeleton-list">
          @for (_ of listItems(); track $index) {
            <div class="ui-skeleton-list-item">
              @if (showListIcon()) {
                <p-skeleton shape="circle" size="2.5rem" [animation]="animation()" />
              }
              <div class="ui-skeleton-list-content">
                <p-skeleton width="70%" height="1rem" [animation]="animation()" />
                <p-skeleton width="40%" height="0.875rem" [animation]="animation()" />
              </div>
            </div>
          }
        </div>
      }
      @default {
        <p-skeleton
          [width]="width()"
          [height]="height()"
          [size]="size()"
          [shape]="shape()"
          [animation]="animation()"
          [styleClass]="styleClass()"
        />
      }
    }
  `,
  styles: [`
    .ui-skeleton-text {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .ui-skeleton-card {
      border-radius: 6px;
      overflow: hidden;
      border: 1px solid white;

      .ui-skeleton-card-content {
        padding: 1rem;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }
    }

    .ui-skeleton-avatar-row {
      display: flex;
      align-items: center;
      gap: 0.75rem;

      .ui-skeleton-avatar-text {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }
    }

    .ui-skeleton-table {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;

      .ui-skeleton-table-row {
        display: flex;
        gap: 1rem;
      }
    }

    .ui-skeleton-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;

      .ui-skeleton-list-item {
        display: flex;
        align-items: center;
        gap: 0.75rem;

        .ui-skeleton-list-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }
      }
    }
  `]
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
