'use client';

import type { ArticleData } from '@/interfaces';
import Image from 'next/image';

interface ArticlePreviewProps {
  article: ArticleData;
}

const ArticlePreview = ({ article }: ArticlePreviewProps) => {
  return (
    <div className="bg-white dark:bg-zinc-800 rounded-lg shadow p-8 max-w-4xl mx-auto">
      <article className="prose prose-lg dark:prose-invert max-w-none">
        {article.coverImage && (
          <Image
            src={article.coverImage}
            alt={article.title}
            width={1200}
            height={384}
            unoptimized
            className="w-full h-96 object-cover rounded-lg mb-6"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        )}

        <div className="mb-4">
          <span className="inline-block px-3 py-1 text-sm font-medium bg-orange-500 text-white rounded-full">
            {article.category}
          </span>
        </div>

        <h1 className="text-4xl font-bold mb-2">
          {article.title || 'Untitled Article'}
        </h1>

        {article.subtitle && (
          <p className="text-xl text-zinc-600 dark:text-zinc-400 mb-4">
            {article.subtitle}
          </p>
        )}

        <div className="flex items-center gap-4 text-sm text-zinc-600 dark:text-zinc-400 mb-8 pb-6 border-b border-zinc-200 dark:border-zinc-700">
          <span>By {article.author || 'Unknown'}</span>
          <span>•</span>
          <span>{new Date(article.publishDate).toLocaleDateString()}</span>
        </div>

        <div
          dangerouslySetInnerHTML={{
            __html: article.content || '<p>No content yet...</p>',
          }}
        />

        {article.tags && (
          <div className="mt-8 pt-6 border-t border-zinc-200 dark:border-zinc-700">
            <div className="flex flex-wrap gap-2">
              {article.tags.split(',').map((tag, index) => (
                <span
                  key={index}
                  className="px-3 py-1 text-sm bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-400 rounded-full"
                >
                  #{tag.trim()}
                </span>
              ))}
            </div>
          </div>
        )}
      </article>
    </div>
  );
};

export default ArticlePreview;
