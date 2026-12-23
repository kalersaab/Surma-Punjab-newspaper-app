'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import AdminPageShell from '@/components/admin/AdminPageShell';
import AdvertisementForm from '@/components/advertisements/AdvertisementForm';
import { Button } from '@/components/ui/button';
import { useAdvertisement } from '@/hooks/advertisement/query';
import {
  useCreateAdvertisement,
  useUpdateAdvertisement,
} from '@/hooks/advertisement/mutation';
import { ApiError } from '@/utils/apiutils';
import type { Advertisement, AdvertisementFormData } from '@/interfaces';

const FORM_ID = 'advertisement-form';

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

interface AdvertisementEditorFormProps {
  adId?: string;
  initialValues: AdvertisementFormData;
}

const AdvertisementEditorForm = ({
  adId,
  initialValues,
}: AdvertisementEditorFormProps) => {
  const router = useRouter();
  const createMutation = useCreateAdvertisement();
  const updateMutation = useUpdateAdvertisement();

  const [formValues, setFormValues] =
    useState<AdvertisementFormData>(initialValues);
  const [formError, setFormError] = useState('');
  const isEditing = Boolean(adId);
  const isSaving = createMutation.isPending || updateMutation.isPending;

  const handleFieldChange = <K extends keyof AdvertisementFormData>(
    field: K,
    value: AdvertisementFormData[K]
  ) => {
    setFormError('');
    setFormValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');

    if (!formValues.title.trim()) {
      setFormError('Title is required.');
      return;
    }

    if (
      formValues.startDate &&
      formValues.endDate &&
      formValues.endDate < formValues.startDate
    ) {
      setFormError('End date cannot be earlier than start date.');
      return;
    }

    try {
      if (adId) {
        await updateMutation.mutateAsync({ id: adId, data: formValues });
      } else {
        await createMutation.mutateAsync(formValues);
      }
      router.push('/admin/advertisements');
    } catch (error) {
      setFormError(getErrorMessage(error, 'Failed to save advertisement'));
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        href="/admin/advertisements"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-orange-600 hover:underline dark:text-orange-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Advertisements
      </Link>

      {formError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
          {formError}
        </div>
      )}

      <div className="rounded-lg bg-white p-6 shadow dark:bg-zinc-800">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            {isEditing ? 'Advertisement Details' : 'Create Advertisement'}
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {isEditing
              ? 'Update campaign details, schedule, or creative.'
              : 'Fill in the details to create a new advertisement.'}
          </p>
        </div>

        <AdvertisementForm
          formId={FORM_ID}
          values={formValues}
          onChange={handleFieldChange}
          disabled={isSaving}
          onSubmit={handleSubmit}
        />

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-zinc-200 pt-5 dark:border-zinc-700">
          <Button
            type="submit"
            form={FORM_ID}
            disabled={isSaving}
            className="rounded-lg bg-orange-500 px-4 py-2 text-white shadow-sm transition-colors hover:bg-orange-600 disabled:opacity-50"
          >
            {isSaving
              ? 'Saving...'
              : isEditing
                ? 'Save Changes'
                : 'Create Advertisement'}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={isSaving}
            onClick={() => router.push('/admin/advertisements')}
            className="rounded-lg px-4 py-2"
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
};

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
        <div className="mx-auto max-w-3xl text-sm text-zinc-600 dark:text-zinc-400">
          Loading advertisement...
        </div>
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
