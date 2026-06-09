import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SplitterModule } from 'primeng/splitter';

export type SplitterLayout = 'horizontal' | 'vertical';
export type SplitterStateStorage = 'session' | 'local';

@Component({
  selector: 'ui-splitter',
  standalone: true,
  imports: [CommonModule, SplitterModule],
  templateUrl: './ui-splitter.component.html',
  styleUrl: './ui-splitter.component.scss'
})
export class UiSplitterComponent {
  layout = input<SplitterLayout>('horizontal');
  gutterSize = input<number>(4);
  stateKey = input<string>('');
  stateStorage = input<SplitterStateStorage>('session');
  minSizes = input<number[]>([]);
  panelSizes = input<number[]>([]);
  styleClass = input<string>('');
  style = input<any>({});

  resizeStart = output<any>();
  resizeEnd = output<any>();

  onResizeStartEvent(event: any): void {
    this.resizeStart.emit(event);
  }

  onResizeEndEvent(event: any): void {
    this.resizeEnd.emit(event);
  }
}
