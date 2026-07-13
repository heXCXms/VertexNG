import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ui-control-group',
  standalone: true,
  templateUrl: './ui-control-group.component.html',
  styleUrl: './ui-control-group.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiControlGroupComponent {
  label = input('');
  hint = input('');
  required = input(false);
  disabled = input(false);
  invalid = input(false);
}