import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { postsRouter } from './routes/posts.js';
import { mediaRouter } from './routes/media.js';

const app = express();

app.use(cors({ origin: env.CLIENT_ORIGIN }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/v2/health', (_req, res) => {
  res.json({ ok: true });
});


app.use('/api/v2/media', mediaRouter);
app.use('/api/v2/posts', postsRouter);
app.use(errorHandler);

await mongoose.connect(env.MONGODB_URI); // Mongoose 8: no useNewUrlParser / useUnifiedTopology
app.listen(env.PORT, () => {
  console.info(`API listening on http://localhost:${env.PORT}`);
});