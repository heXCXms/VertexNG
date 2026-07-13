import { A11yModule } from '@angular/cdk/a11y';
import { ChangeDetectionStrategy, Component, ElementRef, OnDestroy, AfterViewInit, input, output, signal, viewChild } from '@angular/core';
import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';
import { uiInputElement } from '../../shared/dom-event-value';

export type UiFileCaptureFacingMode = 'user' | 'environment';

@Component({
  selector: 'ui-file-upload-capture-dialog',
  standalone: true,
  imports: [A11yModule, UiIconComponent],
  templateUrl: './ui-file-upload-capture-dialog.component.html',
  styleUrl: './ui-file-upload-capture-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiFileUploadCaptureDialogComponent implements AfterViewInit, OnDestroy {
  private readonly video = viewChild<ElementRef<HTMLVideoElement>>('video');
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  private stream: MediaStream | null = null;

  facingMode = input<UiFileCaptureFacingMode>('environment');
  fileName = input<string>('camera-capture.jpg');
  disabled = input<boolean>(false);

  cancel = output<void>();
  save = output<File>();
  edit = output<File>();

  protected readonly cameraReady = signal(false);
  protected readonly capturedUrl = signal('');
  protected readonly capturedFile = signal<File | null>(null);
  protected readonly errorMessage = signal('');

  ngAfterViewInit(): void {
    void this.startCamera();
  }

  ngOnDestroy(): void {
    this.stopCamera();
    this.revokeCaptureUrl();
  }

  protected async startCamera(): Promise<void> {
    this.stopCamera();
    this.errorMessage.set('');
    this.revokeCaptureUrl();
    this.capturedFile.set(null);

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Camera capture is not available in this browser.');
      }

      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: this.facingMode() }, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false
      });
      const video = this.video()?.nativeElement;
      if (video) {
        video.srcObject = this.stream;
        await video.play();
        this.cameraReady.set(true);
      }
    } catch (error) {
      this.cameraReady.set(false);
      this.errorMessage.set(error instanceof Error ? error.message : 'Camera access was denied.');
    }
  }

  protected capture(): void {
    const video = this.video()?.nativeElement;
    const canvas = this.canvas()?.nativeElement;
    if (!video || !canvas || !video.videoWidth || !video.videoHeight) {
      this.errorMessage.set('Camera is not ready. Try again.');
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(blob => {
      if (!blob) {
        this.errorMessage.set('The image could not be captured.');
        return;
      }
      this.setCapturedFile(new File([blob], this.fileName(), { type: 'image/jpeg', lastModified: Date.now() }));
      this.stopCamera();
    }, 'image/jpeg', 0.92);
  }

  protected handleDeviceCapture(event: Event): void {
    const input = uiInputElement(event);
    const file = input?.files?.[0];
    if (file) {
      this.setCapturedFile(file);
      this.stopCamera();
    }
    if (input) {
      input.value = '';
    }
  }

  protected retry(): void {
    void this.startCamera();
  }

  protected saveCapture(editAfterSave = false): void {
    const file = this.capturedFile();
    if (!file || this.disabled()) {
      return;
    }
    (editAfterSave ? this.edit : this.save).emit(file);
  }

  private setCapturedFile(file: File): void {
    this.revokeCaptureUrl();
    this.capturedFile.set(file);
    this.capturedUrl.set(URL.createObjectURL(file));
    this.errorMessage.set('');
  }

  private stopCamera(): void {
    this.stream?.getTracks().forEach(track => track.stop());
    this.stream = null;
    this.cameraReady.set(false);
    const video = this.video()?.nativeElement;
    if (video) {
      video.srcObject = null;
    }
  }

  private revokeCaptureUrl(): void {
    const url = this.capturedUrl();
    if (url) {
      URL.revokeObjectURL(url);
      this.capturedUrl.set('');
    }
  }
}
