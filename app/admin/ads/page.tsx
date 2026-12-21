'use client';

import { useRef, useState, type FormEvent } from 'react';
import Image from 'next/image';
import {
  ExternalLink,
  Megaphone,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import AdminPageShell from '@/components/admin/AdminPageShell';
import LoadingScreen from '@/components/LoadingScreen';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useDeleteAd, useCreateAd, useUpdateAd } from '@/hooks/ad/mutation';
import { useAds } from '@/hooks/ad/query';
import { ApiError } from '@/utils/apiutils';
import type { Ad, AdFormData, AdPosition } from '@/interfaces';

const MAX_AD_IMAGE_SIZE = 5 * 1024 * 1024;

const emptyAdForm = (): AdFormData => ({
  title: '',
  image: '',
  url: '',
  position: 'left',
  active: true,
});

const selectClasses =
  'w-full rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 px-4 py-3 text-zinc-900 dark:text-zinc-100 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-orange-500';

const getErrorMessage = (error: unknown, fallback: string) =>
  error instanceof ApiError
    ? error.message
    : error instanceof Error
      ? error.message
      : fallback;

const AdsContent = () => {
  const adsQuery = useAds();
  const createMutation = useCreateAd();
  const updateMutation = useUpdateAd();
  const deleteMutation = useDeleteAd();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<AdFormData>(emptyAdForm);
  const [formError, setFormError] = useState('');
  const [pageError, setPageError] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const ads = adsQuery.data?.ads ?? [];
  const isSaving = createMutation.isPending || updateMutation.isPending;
  const isDeleting = deleteMutation.isPending;
  const queryError = adsQuery.error
    ? getErrorMessage(adsQuery.error, 'Failed to load ads')
    : '';

  const updateForm = <K extends keyof AdFormData>(
    field: K,
    value: AdFormData[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setForm(emptyAdForm());
    setEditingId(null);
    setFormError('');
    setUploadError('');
    setFormOpen(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const openCreateForm = () => {
    setForm(emptyAdForm());
    setEditingId(null);
    setFormError('');
    setUploadError('');
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openEditForm = (ad: Ad) => {
    setForm({
      title: ad.title,
      image: ad.image,
      url: ad.url,
      position: ad.position,
      active: ad.active,
    });
    setEditingId(ad.id);
    setFormError('');
    setUploadError('');
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImageFile = async (file: File | undefined) => {
    if (!file) return;

    setUploadError('');

    if (!file.type.startsWith('image/')) {
      setUploadError('Please choose an image file.');
      return;
    }

    if (file.size > MAX_AD_IMAGE_SIZE) {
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

      updateForm('image', data.url);
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : 'Failed to upload image.'
      );
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');

    if (!form.title.trim()) {
      setFormError('Title is required');
      return;
    }

    const payload: AdFormData = {
      ...form,
      title: form.title.trim(),
      image: form.image.trim(),
      url: form.url.trim(),
    };

    try {
      if (editingId) {
        await updateMutation.mutateAsync({ id: editingId, data: payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      resetForm();
    } catch (error) {
      setFormError(getErrorMessage(error, 'Failed to save ad'));
    }
  };

  const handleDelete = async (ad: Ad) => {
    if (
      !window.confirm(
        `Delete "${ad.title || 'this ad'}"? This cannot be undone.`
      )
    ) {
      return;
    }

    setPageError('');
    try {
      await deleteMutation.mutateAsync(ad.id);
      if (editingId === ad.id) resetForm();
    } catch (error) {
      setPageError(getErrorMessage(error, 'Failed to delete ad'));
    }
  };

  const handleToggleActive = async (ad: Ad) => {
    setPageError('');
    try {
      await updateMutation.mutateAsync({
        id: ad.id,
        data: {
          title: ad.title,
          image: ad.image,
          url: ad.url,
          position: ad.position,
          active: !ad.active,
        },
      });
    } catch (error) {
      setPageError(getErrorMessage(error, 'Failed to update ad'));
    }
  };

  if (adsQuery.isLoading) {
    return <LoadingScreen fullScreen={false} />;
  }

  return (
    <>
      {(pageError || queryError) && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
          {pageError || queryError}
        </div>
      )}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-orange-600 dark:text-orange-400">
            Advertisements
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Create and manage ads shown in the left and right columns of the
            news list.
          </p>
        </div>
        <Button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-white shadow-sm transition-colors hover:bg-orange-600"
        >
          <Plus className="h-4 w-4" />
          New Ad
        </Button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="mb-6 space-y-5 rounded-lg bg-white p-6 shadow dark:bg-zinc-800"
        >
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              {editingId ? 'Edit Ad' : 'Create Ad'}
            </h3>
            <button
              type="button"
              onClick={resetForm}
              aria-label="Close ad form"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-700 dark:hover:text-zinc-50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="ad-title">Title *</Label>
              <Input
                id="ad-title"
                type="text"
                value={form.title}
                onChange={(event) => updateForm('title', event.target.value)}
                placeholder="Ad headline"
              />
            </div>

            <div>
              <Label htmlFor="ad-position">Position *</Label>
              <select
                id="ad-position"
                value={form.position}
                onChange={(event) =>
                  updateForm('position', event.target.value as AdPosition)
                }
                className={selectClasses}
              >
                <option value="left">Left column</option>
                <option value="right">Right column</option>
              </select>
            </div>
          </div>

          <div>
            <Label htmlFor="ad-url">Link URL</Label>
            <Input
              id="ad-url"
              type="text"
              value={form.url}
              onChange={(event) => updateForm('url', event.target.value)}
              placeholder="https://example.com"
            />
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Optional. Use http://, https://, or a relative path like
              /articles/story.
            </p>
          </div>

          <div>
            <Label htmlFor="ad-image">Image</Label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                id="ad-image"
                type="text"
                value={form.image}
                onChange={(event) => updateForm('image', event.target.value)}
                placeholder="https://example.com/ad.jpg"
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                disabled={isUploading}
                onChange={(event) => handleImageFile(event.target.files?.[0])}
                className="sr-only"
              />
              <Button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-60 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-700"
              >
                <Upload className="h-4 w-4" />
                {isUploading ? 'Uploading...' : 'Upload'}
              </Button>
            </div>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              PNG, JPG, GIF or WebP up to 5 MB.
            </p>
            {uploadError && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {uploadError}
              </p>
            )}
            {form.image && (
              <div className="mt-3 flex items-start gap-3">
                <div className="relative h-24 w-40 overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-700">
                  <Image
                    src={form.image}
                    alt="Ad image preview"
                    width={320}
                    height={192}
                    unoptimized
                    className="h-full w-full object-cover"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => updateForm('image', '')}
                  className="text-xs font-medium text-red-600 hover:underline dark:text-red-400"
                >
                  Remove image
                </button>
              </div>
            )}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(event) => updateForm('active', event.target.checked)}
              className="h-4 w-4 rounded border-zinc-300 text-orange-500 focus:ring-orange-500 dark:border-zinc-600"
            />
            Active (visible on the public news list)
          </label>

          <div className="flex flex-wrap items-center gap-3 border-t border-zinc-200 pt-5 dark:border-zinc-700">
            <Button
              type="submit"
              disabled={isSaving || isUploading}
              className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-white shadow-sm transition-colors hover:bg-orange-600 disabled:opacity-60"
            >
              {isSaving
                ? 'Saving...'
                : editingId
                  ? 'Save Changes'
                  : 'Create Ad'}
            </Button>
            <Button
              type="button"
              onClick={resetForm}
              disabled={isSaving}
              className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {ads.length === 0 ? (
        <div className="rounded-lg bg-white p-10 text-center shadow dark:bg-zinc-800">
          <Megaphone className="mx-auto mb-3 h-10 w-10 text-orange-400" />
          <h3 className="mb-1 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            No ads yet
          </h3>
          <p className="mb-5 text-sm text-zinc-600 dark:text-zinc-400">
            Create an ad to display it in the left or right column of the news
            list.
          </p>
          <Button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-white shadow-sm transition-colors hover:bg-orange-600"
          >
            <Plus className="h-4 w-4" />
            New Ad
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {ads.map((ad) => (
            <article
              key={ad.id}
              className="flex flex-col overflow-hidden rounded-lg bg-white shadow dark:bg-zinc-800"
            >
              <div className="flex gap-4 p-4">
                <div className="relative flex h-24 w-32 shrink-0 items-center justify-center overflow-hidden rounded-md bg-orange-100 dark:bg-zinc-700">
                  {ad.image ? (
                    <Image
                      src={ad.image}
                      alt={ad.title}
                      width={256}
                      height={192}
                      unoptimized
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Megaphone className="h-8 w-8 text-orange-400 dark:text-orange-500" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        ad.position === 'left'
                          ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                          : 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400'
                      }`}
                    >
                      {ad.position === 'left' ? 'Left column' : 'Right column'}
                    </span>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        ad.active
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                          : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                      }`}
                    >
                      {ad.active ? 'Active' : 'Paused'}
                    </span>
                  </div>

                  <h3 className="line-clamp-2 font-semibold text-zinc-900 dark:text-zinc-50">
                    {ad.title}
                  </h3>

                  {ad.url ? (
                    <a
                      href={ad.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex max-w-full items-center gap-1 text-xs text-zinc-500 hover:text-orange-600 dark:text-zinc-400 dark:hover:text-orange-400"
                    >
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{ad.url}</span>
                    </a>
                  ) : (
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      No link
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-zinc-200 p-3 dark:border-zinc-700">
                <button
                  type="button"
                  onClick={() => handleToggleActive(ad)}
                  disabled={isSaving}
                  className="rounded-md px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-60 dark:text-zinc-300 dark:hover:bg-zinc-700"
                >
                  {ad.active ? 'Pause' : 'Activate'}
                </button>
                <span className="ml-auto flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditForm(ad)}
                    className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-orange-600 transition-colors hover:bg-orange-50 dark:text-orange-400 dark:hover:bg-orange-900/20"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(ad)}
                    disabled={isDeleting}
                    className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60 dark:text-red-400 dark:hover:bg-red-900/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
};

const AdsPage = () => {
  return (
    <AdminPageShell title="Advertisements">
      <AdsContent />
    </AdminPageShell>
  );
};

export default AdsPage;
