import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';
import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';

export type UiStepperOrientation = 'horizontal' | 'vertical';

export interface StepItem {
  label: string;
  description?: string;
  icon?: string;
  disabled?: boolean;
  command?: () => void;
}

interface StepView {
  active: boolean;
  completed: boolean;
  description: string;
  iconClass: string;
  index: number;
  label: string;
  markerText: string;
  selectable: boolean;
}

interface StepperView {
  activeStep: number;
  activeStepLabel: string;
  ariaLabel: string;
  canGoPrevious: boolean;
  className: string;
  isLastStep: boolean;
  showNavigation: boolean;
  steps: StepView[];
}

@Component({
  selector: 'ui-stepper',
  standalone: true,
  imports: [UiIconComponent, MatButtonModule],
  templateUrl: './ui-stepper.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-stepper.component.scss'
})
export class UiStepperComponent {
  steps = input<StepItem[]>([]);
  linear = input<boolean>(false);
  orientation = input<UiStepperOrientation>('horizontal');
  showNavigation = input<boolean>(true);
  styleClass = input<string>('');
  ariaLabel = input<string>('Progress');

  stepChange = output<number>();
  complete = output<void>();

  activeStep = model<number>(0);

  protected readonly stepperView = computed<StepperView>(() => {
    const steps = this.steps();
    const activeStep = this.activeStep();
    const canGoNext = this.findEnabledStep(activeStep, 1) !== -1;

    return {
      activeStep,
      activeStepLabel: steps[activeStep]?.label || 'Step content',
      ariaLabel: this.ariaLabel(),
      canGoPrevious: this.findEnabledStep(activeStep, -1) !== -1,
      className: [
        'ui-stepper',
        `ui-stepper--${this.orientation()}`,
        this.linear() ? 'ui-stepper--linear' : '',
        this.styleClass()
      ].filter(Boolean).join(' '),
      isLastStep: !canGoNext,
      showNavigation: this.showNavigation(),
      steps: steps.map((step, index) => ({
        active: activeStep === index,
        completed: index < activeStep,
        description: step.description || '',
        iconClass: step.icon || '',
        index,
        label: step.label,
        markerText: String(index + 1),
        selectable: this.canSelectStepFromState(steps, activeStep, index, this.linear())
      }))
    };
  });

  selectStep(index: number): void {
    if (!this.canSelectStep(index)) {
      return;
    }

    this.setActiveStep(index);
    this.steps()[index]?.command?.();
  }

  onPrevious(index: number): void {
    const previous = this.findEnabledStep(index, -1);
    if (previous !== -1) {
      this.setActiveStep(previous);
    }
  }

  onNext(index: number): void {
    const next = this.findEnabledStep(index, 1);
    if (next !== -1) {
      this.setActiveStep(next);
    }
  }

  onComplete(): void {
    this.complete.emit();
  }

  canSelectStep(index: number): boolean {
    return this.canSelectStepFromState(this.steps(), this.activeStep(), index, this.linear());
  }

  private canSelectStepFromState(steps: readonly StepItem[], activeStep: number, index: number, linear: boolean): boolean {
    const step = steps[index];
    if (!step || step.disabled) {
      return false;
    }

    return !linear || index <= activeStep;
  }

  isCompleted(index: number): boolean {
    return index < this.activeStep();
  }

  private setActiveStep(index: number): void {
    const clamped = Math.max(0, Math.min(index, this.steps().length - 1));
    if (clamped === this.activeStep() || !this.steps()[clamped] || this.steps()[clamped].disabled) {
      return;
    }

    this.activeStep.set(clamped);
    this.stepChange.emit(clamped);
  }

  private findEnabledStep(fromIndex: number, direction: 1 | -1): number {
    const steps = this.steps();
    for (let index = fromIndex + direction; index >= 0 && index < steps.length; index += direction) {
      if (!steps[index].disabled) {
        return index;
      }
    }

    return -1;
  }
}
