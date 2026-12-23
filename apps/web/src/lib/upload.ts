import { CloudinaryUploadSchema, type SignResponse } from '../types/media';

/** Uploads straight to Cloudinary. Native FormData: the browser sets the multipart boundary itself. */
export function uploadToCloudinary(
  file: File,
  sign: SignResponse,
  onProgress: (percent: number) => void,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const body = new FormData();
    body.append('file', file);
    body.append('api_key', sign.apiKey);
    body.append('timestamp', String(sign.timestamp));
    body.append('signature', sign.signature);
    body.append('folder', sign.folder);
    body.append('allowed_formats', sign.allowedFormats);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', sign.uploadUrl);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };

    xhr.onload = () => {
      if (xhr.status < 200 || xhr.status >= 300) {
        reject(new Error(`Cloud upload failed (HTTP ${xhr.status})`));
        return;
      }
      try {
        resolve(CloudinaryUploadSchema.parse(JSON.parse(xhr.responseText)).secure_url);
      } catch {
        reject(new Error('Unexpected response from the media service'));
      }
    };
    xhr.onerror = () => reject(new Error('Network error during upload'));
    xhr.onabort = () => reject(new Error('Upload cancelled'));

    xhr.send(body);
  });
}