'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import AdminPageShell from '@/components/admin/AdminPageShell';
import AdvertisementEditorForm from '@/components/advertisements/AdvertisementEditorForm';
import LoadingScreen from '@/components/LoadingScreen';
import { useAdvertisement } from '@/hooks/advertisement/query';
import { ApiError } from '@/utils/apiutils';
import type { Advertisement, AdvertisementFormData } from '@/interfaces';

const EMPTY_FORM: AdvertisementFormData = {
  title: '',
  advertiser: '',
  description: '',
  imageUrl: '',
  targetUrl: '',
  placement: 'sidebar',
  status: 'draft',
  priority: 0,
  startDate: '',
  endDate: '',
};

const toFormData = (ad: Advertisement): AdvertisementFormData => ({
  title: ad.title,
  advertiser: ad.advertiser,
  description: ad.description,
  imageUrl: ad.imageUrl,
  targetUrl: ad.targetUrl,
  placement: ad.placement,
  status: ad.status,
  priority: ad.priority,
  startDate: ad.startDate ?? '',
  endDate: ad.endDate ?? '',
});

const getErrorMessage = (error: unknown, fallback: string) =>
  error instanceof ApiError
    ? error.message
    : error instanceof Error
      ? error.message
      : fallback;

interface AdvertisementEditorProps {
  adId?: string;
}

const AdvertisementEditor = ({ adId }: AdvertisementEditorProps) => {
  const isEditing = Boolean(adId);
  const adQuery = useAdvertisement(adId ?? null, { enabled: isEditing });
  const ad = adQuery.data?.advertisement;

  const loadError = adQuery.error
    ? getErrorMessage(adQuery.error, 'Failed to load advertisement')
    : isEditing && !adQuery.isLoading && !ad
      ? 'Advertisement not found.'
      : '';

  return (
    <AdminPageShell
      title={isEditing ? 'Edit Advertisement' : 'New Advertisement'}
    >
      {isEditing && adQuery.isLoading ? (
        <LoadingScreen fullScreen={false} message="Loading advertisement..." />
      ) : loadError ? (
        <div className="mx-auto max-w-3xl space-y-5">
          <Link
            href="/admin/advertisements"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-orange-600 hover:underline dark:text-orange-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Advertisements
          </Link>
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
            {loadError}
          </div>
        </div>
      ) : (
        <AdvertisementEditorForm
          key={ad?.id ?? 'new'}
          adId={ad?.id}
          initialValues={ad ? toFormData(ad) : EMPTY_FORM}
        />
      )}
    </AdminPageShell>
  );
};

export default AdvertisementEditor;
