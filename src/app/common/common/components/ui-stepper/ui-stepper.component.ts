import { Component, input, output, model, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StepperModule } from 'primeng/stepper';
import { ButtonModule } from 'primeng/button';
import {StyleClass} from 'primeng/styleclass';

export interface StepItem {
  label: string;
  icon?: string;
  disabled?: boolean;
  command?: () => void;
}

@Component({
  selector: 'ui-stepper',
  standalone: true,
  imports: [CommonModule, StepperModule, ButtonModule, StyleClass],
  template: `
    <p-stepper
      [(value)]="activeStep"
      [linear]="linear()"
      [pStyleClass]="styleClass()"
    >
      @for (step of steps(); track $index; let i = $index) {
        <p-step [value]="i" [disabled]="step.disabled">
          <ng-template pTemplate="header" let-activateCallback="activateCallback" let-value="value">
            <div class="step-header" (click)="activateCallback.emit()">
              @if (step.icon) {
                <i [class]="step.icon"></i>
              } @else {
                <span class="step-number">{{ i + 1 }}</span>
              }
              <span class="step-label">{{ step.label }}</span>
            </div>
          </ng-template>

          <ng-template pTemplate="content" let-prevCallback="prevCallback" let-nextCallback="nextCallback" let-index="index">
            <div class="step-content">
              <ng-content [select]="'[step-' + i + ']'" />
            </div>

            @if (showNavigation()) {
              <div class="step-navigation">
                @if (i > 0) {
                  <p-button
                    label="Previous"
                    icon="pi pi-arrow-left"
                    severity="secondary"
                    [outlined]="true"
                    (onClick)="onPrevious(i, prevCallback)"
                  />
                }
                @if (i < steps().length - 1) {
                  <p-button
                    label="Next"
                    icon="pi pi-arrow-right"
                    iconPos="right"
                    (onClick)="onNext(i, nextCallback)"
                  />
                }
                @if (i === steps().length - 1) {
                  <p-button
                    label="Complete"
                    icon="pi pi-check"
                    severity="success"
                    (onClick)="onComplete()"
                  />
                }
              </div>
            }
          </ng-template>
        </p-step>
      }
    </p-stepper>
  `,
  styles: [`
    .step-header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      padding: 0.5rem;

      .step-number {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 2rem;
        height: 2rem;
        border-radius: 50%;
        background: #3b82f6;
        color: #1d4ed8;
        font-weight: 600;
      }

      .step-label {
        font-weight: 500;
      }
    }

    .step-content {
      padding: 1rem 0;
    }

    .step-navigation {
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
      padding-top: 1rem;
      border-top: 1px solid white;
    }
  `]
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

  onPrevious(index: number, callback: any): void {
    callback.emit();
    this.stepChange.emit(index - 1);
  }

  onNext(index: number, callback: any): void {
    callback.emit();
    this.stepChange.emit(index + 1);
  }

  onComplete(): void {
    this.complete.emit();
  }
}
