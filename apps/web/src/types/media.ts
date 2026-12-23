import { z } from 'zod';

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export const SignResponseSchema = z.object({
  signature: z.string(),
  timestamp: z.number(),
  folder: z.string(),
  allowedFormats: z.string(),
  apiKey: z.string(),
  cloudName: z.string(),
  uploadUrl: z.url(),
  ttl: z.number(),
});
export type SignResponse = z.infer<typeof SignResponseSchema>;

export const CloudinaryUploadSchema = z.object({ secure_url: z.url() });

/** Returns an error message, or null when the file is acceptable. */
export function validateImageFile(file: File): string | null {
  if (!(ALLOWED_MIME_TYPES as readonly string[]).includes(file.type)) {
    return 'Only JPEG, PNG or WebP images are allowed';
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return 'File exceeds the 5 MB limit';
  }
  return null;
}