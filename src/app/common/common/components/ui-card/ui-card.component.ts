import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';

@Component({
  selector: 'ui-card',
  standalone: true,
  imports: [CommonModule, CardModule],
  template: `
    <p-card [header]="header()" [subheader]="subheader()" [styleClass]="styleClass()">
      @if (showHeader()) {
        <ng-template pTemplate="header">
          <ng-content select="[card-header]" />
        </ng-template>
      }

      <ng-content />

      @if (showFooter()) {
        <ng-template pTemplate="footer">
          <ng-content select="[card-footer]" />
        </ng-template>
      }
    </p-card>
  `,
  styles: [`:host { display: block; }`]
})
export class UiCardComponent {
  header = input<string>('');
  subheader = input<string>('');
  styleClass = input<string>('');
  showHeader = input<boolean>(false);
  showFooter = input<boolean>(false);
}
