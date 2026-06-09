import {Component, ChangeDetectionStrategy} from '@angular/core';
import {MessageService} from 'primeng/api';
import {UiToastService} from '@ui/common/components/ui-toast/ui-toast.component';
import {RouterLink, RouterLinkActive, RouterOutlet} from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive
  ],
  providers: [MessageService, UiToastService],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './app.component.scss'
})
export class AppComponent {
  protected readonly navItems = [
    {
      label: 'Components',
      route: '/',
      exact: true
    },
    {
      label: 'Playground',
      route: '/test',
      exact: false
    }
  ];
}
