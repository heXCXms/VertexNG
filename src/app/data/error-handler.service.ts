import { ErrorHandler, Injectable } from '@angular/core';

@Injectable()
export class AlexErrorHandlerService implements ErrorHandler {
	chunkFailedMessage =
		/error loading dynamically imported module|is not a valid JavaScript MIME type|Loading chunk .* failed|Failed to load module script|Expected a JavaScript module script but the server responded with a MIME type of|Failed to fetch dynamically imported module/gm;

  constructor() {
    console.log('AlexErrorHandlerService CHUNK FAILED MESSAGE: ', this.chunkFailedMessage.toString().replace(/\n|\r/gm, ' ').trim() + '');
  }

	handleError(error: any): void {
		console.error(error);
		if (this.chunkFailedMessage.test(error.message)) {
		}
	}
}
