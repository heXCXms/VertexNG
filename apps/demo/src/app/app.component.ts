import {Component, ChangeDetectionStrategy} from '@angular/core';
import {UiToastService} from '@angular-signal-form-design-system/design-system/material/ui-toast/ui-toast.component';
import {RouterLink, RouterLinkActive, RouterOutlet} from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive
  ],
  providers: [UiToastService],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './app.component.scss'
})
export class AppComponent {
  protected readonly navItems = [
    {
      label: 'Design System',
      route: '/component/ui-button',
      exact: false
    },
    {
      label: 'Playground',
      route: '/test',
      exact: false
    }
  ];
}
