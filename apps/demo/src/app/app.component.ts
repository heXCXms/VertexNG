import { DOCUMENT } from '@angular/common';
import {Component, ChangeDetectionStrategy, inject} from '@angular/core';
import {UiToastService} from '@angular-signal-form-design-system/design-system/material/feedback/ui-toast/ui-toast.component';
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
  private readonly document = inject(DOCUMENT);
  protected isDarkTheme = false;

  protected readonly navItems = [
    {
      label: 'Design System',
      route: '/design-system',
      exact: false
    },
    {
      label: 'Playground',
      route: '/test',
      exact: false
    }
  ];

  protected toggleTheme(): void {
    this.isDarkTheme = !this.isDarkTheme;
    this.document.documentElement.classList.toggle('dark', this.isDarkTheme);
  }
}
