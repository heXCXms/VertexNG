import {Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ReactiveFormsModule} from '@angular/forms';
import {MessageService} from 'primeng/api';


// Data

// PrimeNG
import {TabViewModule} from 'primeng/tabview';
import {SplitterModule} from 'primeng/splitter';
import {UiToastService} from '@ui/common/components/ui-toast/ui-toast.component';
import {RouterLink, RouterOutlet} from '@angular/router';
import {UiButtonComponent} from '@ui/common/components/ui-button/ui-button.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TabViewModule,
    SplitterModule,
    RouterOutlet,
    RouterLink,
    UiButtonComponent
  ],
  providers: [MessageService,UiToastService],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {

}
