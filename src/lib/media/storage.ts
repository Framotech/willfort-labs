import { createHash } from 'node:crypto';

export interface StoredMedia {
  fileName: string;
  mimeType: string;
  size: number;
  path: string;
  url: string;
  storageDriver: 'cloudinary';
}

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_VIDEO_BYTES = 25 * 1024 * 1024; // 25 MB

const allowedMimeTypes = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'video/mp4',
]);

export class MediaValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MediaValidationError';
  }
}

export function matchesMagicBytes(mimeType: string, bytes: Uint8Array): boolean {
  if (bytes.length < 4) return false;

  switch (mimeType) {
    case 'image/jpeg':
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case 'image/png':
      return (
        bytes.length >= 8 &&
        bytes[0] === 0x89 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x4e &&
        bytes[3] === 0x47 &&
        bytes[4] === 0x0d &&
        bytes[5] === 0x0a &&
        bytes[6] === 0x1a &&
        bytes[7] === 0x0a
      );
    case 'image/gif':
      return (
        bytes.length >= 6 &&
        bytes[0] === 0x47 &&
        bytes[1] === 0x49 &&
        bytes[2] === 0x46 &&
        bytes[3] === 0x38 &&
        (bytes[4] === 0x37 || bytes[4] === 0x39) &&
        bytes[5] === 0x61
      );
    case 'image/webp':
      return (
        bytes.length >= 12 &&
        bytes[0] === 0x52 &&
        bytes[1] === 0x49 &&
        bytes[2] === 0x46 &&
        bytes[3] === 0x46 &&
        bytes[8] === 0x57 &&
        bytes[9] === 0x45 &&
        bytes[10] === 0x42 &&
        bytes[11] === 0x50
      );
    case 'video/mp4':
      return (
        bytes.length >= 8 &&
        bytes[4] === 0x66 &&
        bytes[5] === 0x74 &&
        bytes[6] === 0x79 &&
        bytes[7] === 0x70
      );
    default:
      return false;
  }
}

function getCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET?.trim();

  if (!cloudName) {
    throw new Error('Cloud media storage is not configured.');
  }

  return { cloudName, apiKey, apiSecret, uploadPreset };
}

function getResourceType(file: File) {
  return file.type.startsWith('video/') ? 'video' : 'image';
}

function sanitizeNamespace(namespace: string) {
  return namespace.replace(/[^a-z0-9_-]/gi, '').toLowerCase() || 'general';
}

function signCloudinaryPayload(params: Record<string, string | number>, apiSecret: string) {
  const payload = Object.entries(params)
    .filter(([, value]) => value !== '')
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join('&');

  return createHash('sha1').update(`${payload}${apiSecret}`).digest('hex');
}

export async function storeCloudMedia(file: File, namespace = 'general'): Promise<StoredMedia> {
  if (!allowedMimeTypes.has(file.type)) {
    throw new MediaValidationError('Unsupported media type');
  }

  if (file.size <= 0) {
    throw new MediaValidationError('Uploaded file is empty');
  }

  const maxBytes = file.type.startsWith('video/') ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if (file.size > maxBytes) {
    const limitMb = Math.round(maxBytes / (1024 * 1024));
    throw new MediaValidationError(`File exceeds maximum allowed size (${limitMb} MB)`);
  }

  const headerBuffer = await file.slice(0, 16).arrayBuffer();
  const headerBytes = new Uint8Array(headerBuffer);
  if (!matchesMagicBytes(file.type, headerBytes)) {
    throw new MediaValidationError('File content does not match declared media type');
  }

  const { cloudName, apiKey, apiSecret, uploadPreset } = getCloudinaryConfig();
  const resourceType = getResourceType(file);
  const folder = `devos-pro-platform/${sanitizeNamespace(namespace)}`;
  const formData = new FormData();

  formData.set('file', file);
  formData.set('folder', folder);

  if (uploadPreset) {
    formData.set('upload_preset', uploadPreset);
  } else if (apiKey && apiSecret) {
    const timestamp = Math.floor(Date.now() / 1000);
    formData.set('api_key', apiKey);
    formData.set('timestamp', String(timestamp));
    formData.set('signature', signCloudinaryPayload({ folder, timestamp }, apiSecret));
  } else {
    throw new Error('Cloud media storage is missing upload credentials.');
  }

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
    { method: 'POST', body: formData },
  );

  if (!response.ok) {
    throw new Error('Cloud media upload failed.');
  }

  const uploaded = (await response.json()) as {
    secure_url: string;
    public_id: string;
    original_filename?: string;
    format?: string;
  };

  return {
    fileName: uploaded.original_filename || file.name,
    mimeType: file.type,
    size: file.size,
    path: uploaded.public_id,
    url: uploaded.secure_url,
    storageDriver: 'cloudinary',
  };
}
