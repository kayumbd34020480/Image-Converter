
export enum ImageMimeType {
  JPEG = 'image/jpeg',
  PNG = 'image/png',
  WEBP = 'image/webp',
}

export interface FormatInfo {
  mimeType: ImageMimeType;
  extension: 'jpeg' | 'png' | 'webp';
  label: string;
}

export const supportedFormats: FormatInfo[] = [
  { mimeType: ImageMimeType.JPEG, extension: 'jpeg', label: 'JPEG' },
  { mimeType: ImageMimeType.PNG, extension: 'png', label: 'PNG' },
  { mimeType: ImageMimeType.WEBP, extension: 'webp', label: 'WEBP' },
];
