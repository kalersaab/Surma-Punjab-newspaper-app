'use client';

import { useState } from 'react';
import {
  Calendar,
  ExternalLink,
  Megaphone,
  Pause,
  Pencil,
  Play,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAdvertisements } from '@/hooks/advertisement/query';
import {
  useCreateAdvertisement,
  useDeleteAdvertisement,
  usePatchAdvertisement,
  useUpdateAdvertisement,
} from '@/hooks/advertisement/mutation';
import {
  AD_PLACEMENTS,
  AD_PLACEMENT_LABELS,
  AD_STATUSES,
  AD_STATUS_LABELS,
} from '@/lib/advertisements';
import { ApiError } from '@/utils/apiutils';
import AdminNavDrawer from '@/components/AdminNavDrawer';
import AdvertisementForm from '@/components/advertisements/AdvertisementForm';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerTitle,
} from '@/components/ui/drawer';
import type {
  AdPlacement,
  AdStatus,
  Advertisement,
  AdvertisementFormData,
} from '@/interfaces';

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

const formatDate = (value: string | null) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
};

const formatSchedule = (ad: Advertisement) => {
  const start = formatDate(ad.startDate);
  const end = formatDate(ad.endDate);
  if (start && end) return `${start} – ${end}`;
  if (start) return `From ${start}`;
  if (end) return `Until ${end}`;
  return 'Always on';
};

const STATUS_BADGE_CLASSES: Record<AdStatus, string> = {
  active:
    'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  paused:
    'bg-zinc-200 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-300',
  draft:
    'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
};

const selectFilterClasses =
  'h-10 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 px-3 text-sm text-zinc-900 dark:text-zinc-100 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-orange-500';

const AdvertisementsPage = () => {
  const isReady = useRequireAuth();
  const [statusFilter, setStatusFilter] = useState<'all' | AdStatus>('all');
  const [placementFilter, setPlacementFilter] = useState<'all' | AdPlacement>(
    'all'
  );
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingAd, setEditingAd] = useState<Advertisement | null>(null);
  const [formValues, setFormValues] =
    useState<AdvertisementFormData>(EMPTY_FORM);

  const adsQuery = useAdvertisements(
    {
      stats: true,
      status: statusFilter === 'all' ? undefined : statusFilter,
      placement: placementFilter === 'all' ? undefined : placementFilter,
      search: search.trim() || undefined,
    },
    { enabled: isReady }
  );

  const createMutation = useCreateAdvertisement();
  const updateMutation = useUpdateAdvertisement();
  const patchMutation = usePatchAdvertisement();
  const deleteMutation = useDeleteAdvertisement();

  const advertisements = adsQuery.data?.advertisements ?? [];
  const stats = adsQuery.data?.stats ?? null;
  const isSaving = createMutation.isPending || updateMutation.isPending;
  const isMutating =
    isSaving || patchMutation.isPending || deleteMutation.isPending;

  const displayError =
    error ||
    (adsQuery.error
      ? adsQuery.error instanceof ApiError
        ? adsQuery.error.message
        : 'Failed to load advertisements'
      : '');

  const openCreate = () => {
    setEditingAd(null);
    setFormValues(EMPTY_FORM);
    setFormError('');
    setIsDrawerOpen(true);
  };

  const openEdit = (ad: Advertisement) => {
    setEditingAd(ad);
    setFormValues(toFormData(ad));
    setFormError('');
    setIsDrawerOpen(true);
  };

  const handleFieldChange = <K extends keyof AdvertisementFormData>(
    field: K,
    value: AdvertisementFormData[K]
  ) => {
    setFormError('');
    setFormValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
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
      if (editingAd) {
        await updateMutation.mutateAsync({
          id: editingAd.id,
          data: formValues,
        });
      } else {
        await createMutation.mutateAsync(formValues);
      }
      setIsDrawerOpen(false);
      setEditingAd(null);
      setFormValues(EMPTY_FORM);
    } catch (err) {
      setFormError(
        err instanceof ApiError
          ? err.message
          : 'Failed to save advertisement'
      );
    }
  };

  const handleToggleStatus = async (ad: Advertisement) => {
    setError('');
    const nextStatus: AdStatus = ad.status === 'active' ? 'paused' : 'active';
    try {
      await patchMutation.mutateAsync({
        id: ad.id,
        data: { status: nextStatus },
      });
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Failed to update advertisement status'
      );
    }
  };

  const handleDelete = async (ad: Advertisement) => {
    if (
      !window.confirm(
        `Delete "${ad.title || 'this advertisement'}"? This cannot be undone.`
      )
    ) {
      return;
    }

    setError('');
    try {
      await deleteMutation.mutateAsync(ad.id);
      if (editingAd?.id === ad.id) {
        setIsDrawerOpen(false);
        setEditingAd(null);
      }
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Failed to delete advertisement'
      );
    }
  };

  if (!isReady || adsQuery.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-900">
        <div className="text-zinc-600 dark:text-zinc-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900">
      <header className="bg-white dark:bg-zinc-800 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center gap-4">
          <div className="flex items-center gap-2 min-w-0">
            <AdminNavDrawer />
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 truncate">
              Advertisements
            </h1>
          </div>
          <Button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors shadow-sm"
          >
            <Plus className="h-4 w-4" />
            New Advertisement
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {displayError && (
          <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
            {displayError}
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white dark:bg-zinc-800 rounded-lg shadow border-t-4 border-orange-500 p-5">
            <h3 className="text-sm font-medium text-orange-600 dark:text-orange-400 mb-1">
              Total Ads
            </h3>
            <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
              {stats?.total ?? advertisements.length}
            </p>
          </div>
          <div className="bg-white dark:bg-zinc-800 rounded-lg shadow border-t-4 border-green-500 p-5">
            <h3 className="text-sm font-medium text-green-700 dark:text-green-400 mb-1">
              Active
            </h3>
            <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
              {stats?.active ?? 0}
            </p>
          </div>
          <div className="bg-white dark:bg-zinc-800 rounded-lg shadow border-t-4 border-amber-400 p-5">
            <h3 className="text-sm font-medium text-amber-700 dark:text-amber-400 mb-1">
              Draft
            </h3>
            <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
              {stats?.draft ?? 0}
            </p>
          </div>
          <div className="bg-white dark:bg-zinc-800 rounded-lg shadow border-t-4 border-zinc-400 p-5">
            <h3 className="text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-1">
              Paused
            </h3>
            <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
              {stats?.paused ?? 0}
            </p>
          </div>
        </div>

        <section className="mt-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
            <div className="relative w-full md:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search advertisements..."
                aria-label="Search advertisements"
                className="h-10 w-full rounded-lg border border-zinc-300 bg-white pl-9 pr-8 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'all' | AdStatus)
                }
                className={selectFilterClasses}
              >
                <option value="all">All Statuses</option>
                {AD_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {AD_STATUS_LABELS[status]}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by placement"
                value={placementFilter}
                onChange={(e) =>
                  setPlacementFilter(e.target.value as 'all' | AdPlacement)
                }
                className={selectFilterClasses}
              >
                <option value="all">All Placements</option>
                {AD_PLACEMENTS.map((placement) => (
                  <option key={placement} value={placement}>
                    {AD_PLACEMENT_LABELS[placement]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {advertisements.length === 0 ? (
            <div className="bg-white dark:bg-zinc-800 rounded-lg shadow p-10 text-center">
              <Megaphone className="mx-auto h-10 w-10 text-orange-400 mb-3" />
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-1">
                No advertisements found
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-5">
                {search || statusFilter !== 'all' || placementFilter !== 'all'
                  ? 'Try adjusting your search or filters.'
                  : 'Create your first advertisement campaign to manage it here.'}
              </p>
              <Button
                onClick={openCreate}
                className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors shadow-sm"
              >
                <Plus className="h-4 w-4" />
                New Advertisement
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {advertisements.map((ad) => (
                <article
                  key={ad.id}
                  className="bg-white dark:bg-zinc-800 rounded-lg shadow overflow-hidden flex flex-col border border-zinc-200 dark:border-zinc-700"
                >
                  {ad.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={ad.imageUrl}
                      alt={ad.title}
                      className="h-40 w-full object-cover bg-zinc-100 dark:bg-zinc-900"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="h-40 w-full bg-orange-50 dark:bg-zinc-700 flex items-center justify-center">
                      <Megaphone className="h-10 w-10 text-orange-400" />
                    </div>
                  )}

                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="inline-block px-2.5 py-0.5 text-xs font-medium bg-orange-500 text-white rounded-full">
                        {AD_PLACEMENT_LABELS[ad.placement]}
                      </span>
                      <span
                        className={`inline-block px-2.5 py-0.5 text-xs font-medium rounded-full ${STATUS_BADGE_CLASSES[ad.status]}`}
                      >
                        {AD_STATUS_LABELS[ad.status]}
                      </span>
                      {ad.priority > 0 && (
                        <span className="inline-block px-2 py-0.5 text-xs font-medium bg-zinc-100 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-300 rounded-full">
                          P{ad.priority}
                        </span>
                      )}
                    </div>

                    <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 line-clamp-1">
                      {ad.title}
                    </h2>
                    {ad.advertiser && (
                      <p className="text-xs font-medium text-orange-600 dark:text-orange-400 mt-0.5">
                        {ad.advertiser}
                      </p>
                    )}
                    {ad.description && (
                      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">
                        {ad.description}
                      </p>
                    )}

                    <div className="mt-3 space-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 shrink-0" />
                        <span>{formatSchedule(ad)}</span>
                      </div>
                      {ad.targetUrl && (
                        <a
                          href={ad.targetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-orange-600 dark:text-orange-400 hover:underline truncate max-w-full"
                        >
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{ad.targetUrl}</span>
                        </a>
                      )}
                    </div>

                    <div className="mt-auto pt-4">
                      <div className="pt-3 border-t border-zinc-200 dark:border-zinc-700 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          disabled={isMutating}
                          onClick={() => handleToggleStatus(ad)}
                          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium border border-zinc-200 dark:border-zinc-600 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700 disabled:opacity-50 transition-colors"
                        >
                          {ad.status === 'active' ? (
                            <>
                              <Pause className="h-3.5 w-3.5" />
                              Pause
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5" />
                              Activate
                            </>
                          )}
                        </button>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isMutating}
                            onClick={() => openEdit(ad)}
                            aria-label={`Edit ${ad.title}`}
                            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-zinc-700 disabled:opacity-50 transition-colors"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={isMutating}
                            onClick={() => handleDelete(ad)}
                            aria-label={`Delete ${ad.title}`}
                            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50 transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <Drawer
        open={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
        direction="right"
      >
        <DrawerContent>
          <div className="flex items-center justify-between border-b border-orange-100 dark:border-zinc-800 px-6 py-4 shrink-0">
            <div>
              <DrawerTitle className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                {editingAd ? 'Edit Advertisement' : 'New Advertisement'}
              </DrawerTitle>
              <DrawerDescription className="text-xs text-zinc-500 dark:text-zinc-400">
                {editingAd
                  ? 'Update campaign details, schedule, or creative.'
                  : 'Fill in the details to create a new advertisement.'}
              </DrawerDescription>
            </div>
            <DrawerClose asChild>
              <button
                type="button"
                aria-label="Close advertisement form"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-orange-600 dark:text-orange-400 hover:bg-orange-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </DrawerClose>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5">
            {formError && (
              <div className="mb-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
                {formError}
              </div>
            )}
            <AdvertisementForm
              formId={FORM_ID}
              values={formValues}
              onChange={handleFieldChange}
              disabled={isSaving}
              onSubmit={handleSubmit}
            />
          </div>

          <DrawerFooter className="border-t border-orange-100 dark:border-zinc-800 flex-row items-center justify-between gap-3 shrink-0">
            <Button
              type="submit"
              form={FORM_ID}
              disabled={isSaving}
              className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors shadow-sm disabled:opacity-50"
            >
              {isSaving
                ? 'Saving...'
                : editingAd
                  ? 'Save Changes'
                  : 'Create Advertisement'}
            </Button>
            <DrawerClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={isSaving}
                className="px-4 py-2 rounded-lg"
              >
                Cancel
              </Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  );
};

export default AdvertisementsPage;
