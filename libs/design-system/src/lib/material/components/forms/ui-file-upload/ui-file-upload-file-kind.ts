const IMAGE_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg', 'heic', 'heif', 'avif', 'tif', 'tiff']);

export function uiFileExtension(name: string): string {
  const index = name.lastIndexOf('.');
  if (index < 0 || index === name.length - 1) {
    return '';
  }

  return name.slice(index + 1).toLowerCase();
}

export function uiFileIsImage(name: string, type: string): boolean {
  return type.toLowerCase().startsWith('image/') || IMAGE_EXTENSIONS.has(uiFileExtension(name));
}

export function uiFileIsPdf(name: string, type: string): boolean {
  return type.toLowerCase() === 'application/pdf' || uiFileExtension(name) === 'pdf';
}

export function uiFileIsPreviewable(name: string, type: string): boolean {
  return uiFileIsImage(name, type) || uiFileIsPdf(name, type);
}
