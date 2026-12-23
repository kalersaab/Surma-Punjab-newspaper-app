'use client';

import { useRef, useState } from 'react';
import { ARTICLE_CATEGORIES } from '@/lib/categories';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import DatePicker from '@/components/ui/date-picker';
import type { ArticleData } from '@/interfaces';

const MAX_COVER_SIZE = 5 * 1024 * 1024;

interface ArticleMetadataFormProps {
  article: ArticleData;
  onChange: (field: keyof ArticleData, value: string) => void;
}

const selectClasses =
  'w-full rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 px-4 py-3 text-zinc-900 dark:text-zinc-100 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-orange-500';

const ArticleMetadataForm = ({
  article,
  onChange,
}: ArticleMetadataFormProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [coverError, setCoverError] = useState<string | null>(null);

  const handleCoverFile = async (file: File | undefined) => {
    if (!file) return;

    setCoverError(null);

    if (!file.type.startsWith('image/')) {
      setCoverError('Please choose an image file.');
      return;
    }

    if (file.size > MAX_COVER_SIZE) {
      setCoverError('Image must be smaller than 5 MB.');
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/uploads', {
        method: 'POST',
        body: formData,
        credentials: 'same-origin',
      });
      const data = (await response.json().catch(() => null)) as
        | { success?: boolean; url?: string; message?: string }
        | null;

      if (!response.ok || !data?.success || typeof data.url !== 'string') {
        throw new Error(data?.message || 'Failed to upload image.');
      }

      onChange('coverImage', data.url);
    } catch (error) {
      setCoverError(
        error instanceof Error ? error.message : 'Failed to upload image.'
      );
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-800 rounded-lg shadow p-6 space-y-6">
      <h2 className="text-xl font-semibold text-orange-600 dark:text-orange-400 mb-4">
        Article Information
      </h2>

      <div>
        <Label htmlFor="article-title">Title *</Label>
        <Input
          id="article-title"
          type="text"
          value={article.title}
          onChange={(e) => onChange('title', e.target.value)}
          placeholder="Enter article title..."
          className="text-2xl font-bold"
        />
      </div>

      <div>
        <Label htmlFor="article-subtitle">Subtitle</Label>
        <Input
          id="article-subtitle"
          type="text"
          value={article.subtitle}
          onChange={(e) => onChange('subtitle', e.target.value)}
          placeholder="Enter article subtitle..."
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <Label htmlFor="article-category">Category *</Label>
          <select
            id="article-category"
            value={article.category}
            onChange={(e) => onChange('category', e.target.value)}
            className={selectClasses}
          >
            {ARTICLE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <Label htmlFor="article-author">Author *</Label>
          <Input
            id="article-author"
            type="text"
            value={article.author}
            onChange={(e) => onChange('author', e.target.value)}
            placeholder="Author name"
          />
        </div>

        <div>
          <Label htmlFor="article-publish-date">Publish Date</Label>
          <DatePicker
            id="article-publish-date"
            value={article.publishDate}
            onChange={(value) => onChange('publishDate', value)}
            placeholder="Select publish date"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="article-cover-image">Cover Image</Label>
        <input
          ref={fileInputRef}
          id="article-cover-image"
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          disabled={isUploading}
          onChange={(e) => handleCoverFile(e.target.files?.[0])}
          className="mt-2 block w-full cursor-pointer rounded-lg border border-dashed border-zinc-300 bg-zinc-50 px-3 py-2 text-sm text-zinc-600 file:mr-3 file:rounded file:border-0 file:bg-zinc-900 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:file:bg-zinc-100 dark:file:text-zinc-900"
        />
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          {isUploading
            ? 'Uploading...'
            : 'PNG, JPG, GIF or WebP up to 5 MB.'}
        </p>
        {coverError && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">
            {coverError}
          </p>
        )}
        {article.coverImage && (
          <div className="mt-3 space-y-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.coverImage}
              alt="Cover preview"
              className="max-h-48 rounded-lg object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
            <button
              type="button"
              onClick={() => onChange('coverImage', '')}
              disabled={isUploading}
              className="text-xs font-medium text-red-600 hover:underline disabled:opacity-60 dark:text-red-400"
            >
              Remove cover image
            </button>
          </div>
        )}
      </div>

      <div>
        <Label htmlFor="article-tags">Tags (comma-separated)</Label>
        <Input
          id="article-tags"
          type="text"
          value={article.tags}
          onChange={(e) => onChange('tags', e.target.value)}
          placeholder="breaking news, local, trending"
        />
      </div>
    </div>
  );
};

export default ArticleMetadataForm;
