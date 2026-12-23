import { useId, useState, type ChangeEvent, type FormEvent } from 'react';
import { z } from 'zod';
import { apiRequest } from '../lib/api';
import type { FeedPost } from '../lib/feed';
import { uploadToCloudinary } from '../lib/upload';
import { SignResponseSchema, validateImageFile } from '../types/media';
import { PostSchema, type Post } from '../types/post';

const CaptionSchema = z.string().trim().min(1, 'Caption is required').max(500, 'Caption is too long');

interface EvidenceUploadFormProps {
  authorUid: string;
  username: string;
  onOptimisticAdd: (post: FeedPost) => void;
  onConfirmed: (tempId: string, post: Post) => void;
  onRollback: (tempId: string) => void;
}

export function EvidenceUploadForm({
  authorUid,
  username,
  onOptimisticAdd,
  onConfirmed,
  onRollback,
}: EvidenceUploadFormProps) {
  const fileId = useId();
  const captionId = useId();
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState('');
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const next = e.target.files?.[0] ?? null;
    const problem = next ? validateImageFile(next) : null;
    if (problem) {
      setError(problem);
      setFile(null);
      e.target.value = '';
      return;
    }
    setError(null);
    setFile(next);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;

    if (!file) {
      setError('Choose an image first');
      return;
    }
    const parsedCaption = CaptionSchema.safeParse(caption);
    if (!parsedCaption.success) {
      setError(parsedCaption.error.issues[0]?.message ?? 'Invalid caption');
      return;
    }

    setError(null);
    setUploading(true);
    setProgress(0);

    const tempId = `optimistic-${crypto.randomUUID()}`;
    const previewUrl = URL.createObjectURL(file);
    onOptimisticAdd({
      _id: tempId,
      authorUid,
      username,
      caption: parsedCaption.data,
      mediaUrl: previewUrl,
      createdAt: new Date().toISOString(),
      pending: true,
    });

    try {
      const sign = await apiRequest('/api/v2/media/sign', SignResponseSchema, {
        method: 'POST',
        auth: true,
        body: { mimeType: file.type, size: file.size },
      });
      const mediaUrl = await uploadToCloudinary(file, sign, setProgress);
      const created = await apiRequest('/api/v2/posts', PostSchema, {
        method: 'POST',
        auth: true,
        body: { caption: parsedCaption.data, mediaUrl },
      });
      onConfirmed(tempId, created);
      form.reset();
      setFile(null);
      setCaption('');
    } catch (err) {
      onRollback(tempId); // roll the optimistic card back and keep the form so the user can retry
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      URL.revokeObjectURL(previewUrl);
      setUploading(false);
    }
  }

  return (
    <form className="upload-form" onSubmit={handleSubmit} noValidate>
      <h2>Submit verified evidence</h2>
      <div className="field">
        <label htmlFor={fileId}>Evidence image (JPEG, PNG or WebP, max 5 MB)</label>
        <input
          id={fileId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          disabled={uploading}
        />
      </div>
      <div className="field">
        <label htmlFor={captionId}>Caption</label>
        <textarea
          id={captionId}
          rows={3}
          maxLength={500}
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          disabled={uploading}
        />
      </div>
      {uploading && (
        <p>
          <progress aria-label="Upload progress" value={progress} max={100}>
            {progress}%
          </progress>{' '}
          {progress}%
        </p>
      )}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button type="submit" disabled={uploading}>
        {uploading ? 'Uploading…' : 'Submit evidence'}
      </button>
    </form>
  );
}