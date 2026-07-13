export type UiFileUploadCropMode = 'original' | 'square' | 'wide' | 'portrait' | 'free';
export type UiFileUploadEditorTool = 'crop' | 'finetune' | 'filter';
export type UiFileUploadImageFilter = 'none' | 'mono' | 'warm' | 'cool';

export interface UiFileUploadCropBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface UiFileUploadImageEditDraft {
  rotation: number;
  flipX: boolean;
  flipY: boolean;
  crop: UiFileUploadCropMode;
  cropBox: UiFileUploadCropBox;
  brightness: number;
  contrast: number;
  saturation: number;
  filter: UiFileUploadImageFilter;
}
