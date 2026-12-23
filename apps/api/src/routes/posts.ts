import { Router } from 'express';
import { Post, toPostDto } from '../models/Post.js';

export const postsRouter = Router();

postsRouter.get('/', async (_req, res) => {
  const posts = await Post.find().sort({ createdAt: -1 }).limit(20).lean();
  res.json(posts.map(toPostDto));
});