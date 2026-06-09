import { ErrorHandler, Injectable } from '@angular/core';

@Injectable()
export class AlexErrorHandlerService implements ErrorHandler {
  private readonly chunkFailedMessage =
    /error loading dynamically imported module|is not a valid JavaScript MIME type|Loading chunk .* failed|Failed to load module script|Expected a JavaScript module script but the server responded with a MIME type of|Failed to fetch dynamically imported module/i;

  handleError(error: unknown): void {
    const message = this.getErrorMessage(error);

    if (this.chunkFailedMessage.test(message)) {
      console.warn('A lazy-loaded application chunk failed to load. Refresh the page after a deployment.');
      return;
    }

    console.error(error);
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }

    if (typeof error === 'string') {
      return error;
    }

    return '';
  }
}
