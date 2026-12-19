'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Newspaper } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ArticleCoverImageProps {
  src?: string;
  alt: string;
  sizes?: string;
  className?: string;
  iconClassName?: string;
}

const ArticleCoverImage = ({
  src,
  alt,
  sizes = '100vw',
  className,
  iconClassName,
}: ArticleCoverImageProps) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-orange-100 to-amber-50 dark:from-zinc-800 dark:to-zinc-900">
        <Newspaper
          className={cn(
            'h-12 w-12 text-orange-300 dark:text-zinc-600',
            iconClassName
          )}
        />
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      sizes={sizes}
      className={cn('object-cover', className)}
      onError={() => setFailed(true)}
    />
  );
};

export default ArticleCoverImage;
