'use client';

import { ARTICLE_CATEGORIES } from '@/lib/categories';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { ArticleData } from '@/interfaces';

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
          <Input
            id="article-publish-date"
            type="date"
            value={article.publishDate}
            onChange={(e) => onChange('publishDate', e.target.value)}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="article-cover-image">Cover Image URL</Label>
        <Input
          id="article-cover-image"
          type="url"
          value={article.coverImage}
          onChange={(e) => onChange('coverImage', e.target.value)}
          placeholder="https://example.com/image.jpg"
        />
        {article.coverImage && (
          <div className="mt-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.coverImage}
              alt="Cover preview"
              className="max-h-48 rounded-lg object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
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
