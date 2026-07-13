export interface UIDocumentHttp {
  id: string;
  mimeType: string;
  base64String: string;
  metadata: string;
  fileUrl: string;
  name: string;
  originalName: string;
  relativePath: string;
  sizeInBytes: number;
  uploadedDate: string;
  isNotSaved: boolean;
}

export interface UIDocumentVM extends UIDocumentHttp {
  extension: string;
  isImageFile: boolean;
  isPdfFile: boolean;
  isDocumentFile: boolean;
  isPreviewPossible: boolean;
  humanReadableSize: string;
}

const imageExtensions = new Set(['png', 'jpeg', 'jpg', 'gif', 'jfif', 'heic', 'heif', 'webp']);
const documentExtensions = new Set(['doc', 'docx', 'txt', 'xls', 'xlsx', 'ppt', 'pptx', 'pdf', 'csv']);

export function uiDocumentHttpToView(document: UIDocumentHttp): UIDocumentVM {
  const source = document.fileUrl || document.originalName || document.name;
  const extension = source.split(/[?#]/)[0].split('.').pop()?.toLowerCase() ?? '';
  const isImageFile = document.mimeType.startsWith('image/') || imageExtensions.has(extension);
  const isPdfFile = document.mimeType === 'application/pdf' || extension === 'pdf';

  return {
    ...document,
    extension,
    isImageFile,
    isPdfFile,
    isDocumentFile: documentExtensions.has(extension),
    isPreviewPossible: isImageFile || isPdfFile,
    humanReadableSize: uiDocumentSize(document.sizeInBytes)
  };
}

export function uiDocumentHttpToViewArray(documents: readonly UIDocumentHttp[]): UIDocumentVM[] {
  return documents.map(uiDocumentHttpToView);
}

function uiDocumentSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0 B';
  }

  const units = ['B', 'KB', 'MB', 'GB'];
  const unitIndex = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** unitIndex;
  return `${value >= 10 || unitIndex === 0 ? Math.round(value) : value.toFixed(1)} ${units[unitIndex]}`;
}
