import { v2 as cloudinary } from 'cloudinary';
import { Router } from 'express';
import { env } from '../config/env.js';
import { verifyFirebaseToken } from '../middleware/auth.js';
import { ALLOWED_FORMATS, SignRequestSchema } from '../schemas/media.js';

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
  secure: true,
});

export const mediaRouter = Router();

mediaRouter.post('/sign', verifyFirebaseToken, (req, res) => {
  const user = req.user;
  if (!user) {
    res.status(401).json({ error: 'Unauthenticated' });
    return;
  }

  SignRequestSchema.parse(req.body); // invalid MIME or > 5 MB → ZodError → HTTP 400

  const timestamp = Math.round(Date.now() / 1000);
  const folder = `evidence-feed/${user.uid}`;
  const allowedFormats = ALLOWED_FORMATS.join(',');

  // The signed params are bound to the upload: Cloudinary rejects any change to them.
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder, allowed_formats: allowedFormats },
    env.CLOUDINARY_API_SECRET,
  );

  res.json({
    signature,
    timestamp,
    folder,
    allowedFormats,
    apiKey: env.CLOUDINARY_API_KEY, // the key is public; the SECRET never leaves the server
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    uploadUrl: `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/image/upload`,
    ttl: 3600, // Cloudinary rejects signatures older than 1 hour
  });
});