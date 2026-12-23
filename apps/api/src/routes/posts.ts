import { Router } from 'express';
import { env } from '../config/env.js';
import { pusher } from '../lib/pusher.js';
import { verifyFirebaseToken } from '../middleware/auth.js';
import { Post, toPostDto } from '../models/Post.js';
import { CreatePostSchema } from '../schemas/post.js';

export const postsRouter = Router();

// Public read
postsRouter.get('/', async (_req, res) => {
  const posts = await Post.find().sort({ createdAt: -1 }).limit(20).lean();
  res.json(posts.map(toPostDto));
});

// Protected mutation
postsRouter.post('/', verifyFirebaseToken, async (req, res) => {
  const user = req.user;
  if (!user) {
    res.status(401).json({ error: 'Unauthenticated' });
    return;
  }

  const body = CreatePostSchema.parse(req.body);

  // Only accept media hosted in OUR Cloudinary account.
  if (!body.mediaUrl.startsWith(`https://res.cloudinary.com/${env.CLOUDINARY_CLOUD_NAME}/`)) {
    res.status(400).json({ error: 'mediaUrl must point to this project’s Cloudinary account' });
    return;
  }

  const created = await Post.create({
    authorUid: user.uid,
    username: user.username,
    caption: body.caption,
    mediaUrl: body.mediaUrl,
  });
  const dto = toPostDto(created);

  try {
    await pusher.trigger('posts', 'inserted', dto);
  } catch (err) {
    console.error('Pusher broadcast failed', err); // the post is saved, so do not fail the request
  }

  res.status(201).json(dto);
});