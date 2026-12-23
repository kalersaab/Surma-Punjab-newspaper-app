import { Suspense } from 'react';
import AdvertisementEditor from '@/components/advertisements/AdvertisementEditor';
import LoadingScreen from '@/components/LoadingScreen';

interface EditAdvertisementPageProps {
  params: Promise<{ id: string }>;
}

const EditAdvertisementContent = async ({
  params,
}: EditAdvertisementPageProps) => {
  const { id } = await params;
  return <AdvertisementEditor adId={id} />;
};

const EditAdvertisementPage = ({ params }: EditAdvertisementPageProps) => {
  return (
    <Suspense fallback={<LoadingScreen message="Loading advertisement..." />}>
      <EditAdvertisementContent params={params} />
    </Suspense>
  );
};

export default EditAdvertisementPage;
