import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import { getNavCategories } from '@/lib/navCategories';

export default async function ShopLayout({ children }) {
  const categories = await getNavCategories();

  return (
    <div className="flex flex-col min-h-screen bg-white text-[#292329]">
      <Navbar categories={categories} />
      <main className="flex-1 bg-white">{children}</main>
      <Footer />
      <WhatsAppButton phone="919500381414" />
    </div>
  );
}
