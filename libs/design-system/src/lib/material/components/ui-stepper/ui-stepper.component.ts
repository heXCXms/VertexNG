import { Component, input, output, model, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';

export interface StepItem {
  label: string;
  icon?: string;
  disabled?: boolean;
  command?: () => void;
}

@Component({
  selector: 'ui-stepper',
  standalone: true,
  imports: [CommonModule, MatButtonModule],
  templateUrl: './ui-stepper.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-stepper.component.scss'
})
export class UiStepperComponent {
  steps = input<StepItem[]>([]);
  linear = input<boolean>(false);
  orientation = input<'horizontal' | 'vertical'>('horizontal');
  showNavigation = input<boolean>(true);
  styleClass = input<string>('');

  stepChange = output<number>();
  complete = output<void>();

  activeStep = model<number>(0);

  onPrevious(index: number): void {
    this.activeStep.set(index - 1);
    this.stepChange.emit(index - 1);
  }

  onNext(index: number): void {
    this.activeStep.set(index + 1);
    this.stepChange.emit(index + 1);
  }

  onComplete(): void {
    this.complete.emit();
  }
}
