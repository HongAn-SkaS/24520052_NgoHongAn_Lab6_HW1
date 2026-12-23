import { Schema, model, type Types } from 'mongoose';

export interface PostDoc {
  authorUid: string;
  username: string;
  caption: string;
  mediaUrl: string;
  createdAt: Date;
  updatedAt: Date;
}

const postSchema = new Schema<PostDoc>(
  {
    authorUid: { type: String, required: true, index: true },
    username: { type: String, required: true, trim: true },
    caption: { type: String, required: true, trim: true, maxlength: 500 },
    mediaUrl: { type: String, required: true },
  },
  { timestamps: true },
);

postSchema.index({ createdAt: -1 }); // optimizes the feed query: .sort({ createdAt: -1 })

export const Post = model<PostDoc>('Post', postSchema);

export type PostLike = Pick<PostDoc, 'authorUid' | 'username' | 'caption' | 'mediaUrl' | 'createdAt'> & {
  _id: Types.ObjectId;
};

// Shape sent to the browser (and to Pusher). Matches the web PostSchema exactly.
export function toPostDto(doc: PostLike) {
  return {
    _id: doc._id.toString(),
    authorUid: doc.authorUid,
    username: doc.username,
    caption: doc.caption,
    mediaUrl: doc.mediaUrl,
    createdAt: doc.createdAt.toISOString(),
  };
}