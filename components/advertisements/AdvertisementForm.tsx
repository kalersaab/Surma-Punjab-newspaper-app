'use client';

import { useRef, useState } from 'react';
import {
  AD_PLACEMENTS,
  AD_PLACEMENT_LABELS,
  AD_STATUSES,
  AD_STATUS_LABELS,
} from '@/lib/advertisements';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import DatePicker from '@/components/ui/date-picker';
import type { AdvertisementFormData, AdPlacement, AdStatus } from '@/interfaces';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const selectClasses =
  'w-full rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 px-4 py-3 text-zinc-900 dark:text-zinc-100 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-orange-500';

const textareaClasses =
  'w-full rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 px-4 py-3 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50';

interface AdvertisementFormProps {
  values: AdvertisementFormData;
  onChange: <K extends keyof AdvertisementFormData>(
    field: K,
    value: AdvertisementFormData[K]
  ) => void;
  disabled?: boolean;
  formId?: string;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}

const AdvertisementForm = ({
  values,
  onChange,
  disabled = false,
  formId = 'advertisement-form',
  onSubmit,
}: AdvertisementFormProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleImageFile = async (file: File | undefined) => {
    if (!file) return;

    setUploadError(null);

    if (!file.type.startsWith('image/')) {
      setUploadError('Please choose an image file.');
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setUploadError('Image must be smaller than 5 MB.');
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

      onChange('imageUrl', data.url);
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : 'Failed to upload image.'
      );
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <form id={formId} onSubmit={onSubmit} className="space-y-5">
      <div>
        <Label htmlFor="ad-title">Title *</Label>
        <Input
          id="ad-title"
          type="text"
          required
          disabled={disabled}
          value={values.title}
          onChange={(e) => onChange('title', e.target.value)}
          placeholder="Summer Sale Banner"
        />
      </div>

      <div>
        <Label htmlFor="ad-advertiser">Advertiser</Label>
        <Input
          id="ad-advertiser"
          type="text"
          disabled={disabled}
          value={values.advertiser}
          onChange={(e) => onChange('advertiser', e.target.value)}
          placeholder="Company or sponsor name"
        />
      </div>

      <div>
        <Label htmlFor="ad-description">Description</Label>
        <textarea
          id="ad-description"
          rows={3}
          disabled={disabled}
          value={values.description}
          onChange={(e) => onChange('description', e.target.value)}
          placeholder="Short campaign note or ad copy..."
          className={textareaClasses}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="ad-placement">Placement *</Label>
          <select
            id="ad-placement"
            disabled={disabled}
            value={values.placement}
            onChange={(e) =>
              onChange('placement', e.target.value as AdPlacement)
            }
            className={selectClasses}
          >
            {AD_PLACEMENTS.map((placement) => (
              <option key={placement} value={placement}>
                {AD_PLACEMENT_LABELS[placement]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <Label htmlFor="ad-status">Status *</Label>
          <select
            id="ad-status"
            disabled={disabled}
            value={values.status}
            onChange={(e) => onChange('status', e.target.value as AdStatus)}
            className={selectClasses}
          >
            {AD_STATUSES.map((status) => (
              <option key={status} value={status}>
                {AD_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <Label htmlFor="ad-priority">Priority</Label>
          <Input
            id="ad-priority"
            type="number"
            min={0}
            step={1}
            disabled={disabled}
            value={values.priority}
            onChange={(e) =>
              onChange('priority', Math.max(0, Number(e.target.value) || 0))
            }
          />
        </div>

        <div>
          <Label htmlFor="ad-start-date">Start Date</Label>
          <DatePicker
            id="ad-start-date"
            value={values.startDate}
            onChange={(value) => onChange('startDate', value)}
            disabled={disabled}
            placeholder="Select start date"
          />
        </div>

        <div>
          <Label htmlFor="ad-end-date">End Date</Label>
          <DatePicker
            id="ad-end-date"
            value={values.endDate}
            onChange={(value) => onChange('endDate', value)}
            disabled={disabled}
            placeholder="Select end date"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="ad-target-url">Target URL</Label>
        <Input
          id="ad-target-url"
          type="url"
          disabled={disabled}
          value={values.targetUrl}
          onChange={(e) => onChange('targetUrl', e.target.value)}
          placeholder="https://example.com"
        />
      </div>

      <div>
        <Label htmlFor="ad-image-file">Creative Image</Label>
        <input
          ref={fileInputRef}
          id="ad-image-file"
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          disabled={disabled || isUploading}
          onChange={(e) => handleImageFile(e.target.files?.[0])}
          className="mt-1 block w-full cursor-pointer rounded-lg border border-dashed border-zinc-300 bg-zinc-50 px-3 py-2 text-sm text-zinc-600 file:mr-3 file:rounded file:border-0 file:bg-zinc-900 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:file:bg-zinc-100 dark:file:text-zinc-900"
        />
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          {isUploading
            ? 'Uploading...'
            : 'Upload PNG, JPG, GIF or WebP up to 5 MB, or paste an image URL below.'}
        </p>
        {uploadError && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">
            {uploadError}
          </p>
        )}

        <Input
          id="ad-image-url"
          type="text"
          disabled={disabled || isUploading}
          value={values.imageUrl}
          onChange={(e) => onChange('imageUrl', e.target.value)}
          placeholder="https://... or /api/uploads/..."
          className="mt-3"
          aria-label="Image URL"
        />

        {values.imageUrl && (
          <div className="mt-3 space-y-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={values.imageUrl}
              alt="Advertisement preview"
              className="max-h-48 w-full rounded-lg border border-zinc-200 object-cover dark:border-zinc-700"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
            <button
              type="button"
              onClick={() => onChange('imageUrl', '')}
              disabled={disabled || isUploading}
              className="text-xs font-medium text-red-600 hover:underline disabled:opacity-60 dark:text-red-400"
            >
              Remove image
            </button>
          </div>
        )}
      </div>
    </form>
  );
};

export default AdvertisementForm;
