import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, TemplateRef } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';

export interface UiAccordionItem {
  id: string;
  title: string;
  description?: string;
  disabled?: boolean;
  expanded?: boolean;
}

@Component({
  selector: 'ui-accordion',
  standalone: true,
  imports: [MatExpansionModule, NgTemplateOutlet],
  templateUrl: './ui-accordion.component.html',
  styleUrl: './ui-accordion.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiAccordionComponent {
  items = input.required<readonly UiAccordionItem[]>();
  multiple = input(false);
  content = input.required<TemplateRef<{ $implicit: UiAccordionItem }>>();
}
