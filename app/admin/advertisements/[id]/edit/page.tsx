import AdvertisementEditor from '@/components/advertisements/AdvertisementEditor';

interface EditAdvertisementPageProps {
  params: Promise<{ id: string }>;
}

const EditAdvertisementPage = async ({ params }: EditAdvertisementPageProps) => {
  const { id } = await params;
  return <AdvertisementEditor adId={id} />;
};

export default EditAdvertisementPage;
