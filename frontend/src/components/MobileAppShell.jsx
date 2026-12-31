import EmergencyBanner from '../components/EmergencyBanner';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import MobileAppShell from '../components/MobileAppShell';

export default function MainLayout({ children }) {
  return (
    <>
      {/* Desktop Website View */}
      <div className="hidden md:flex min-h-screen flex-col bg-slate-50 text-slate-900">
        <EmergencyBanner />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>

      {/* Native Mobile / APK App View */}
      <div className="md:hidden">
        <MobileAppShell>{children}</MobileAppShell>
      </div>
    </>
  );
}
