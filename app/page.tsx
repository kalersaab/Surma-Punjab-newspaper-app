import { redirect } from 'next/navigation';

const Home = () => {
  redirect('/admin/login');
};

export default Home;
