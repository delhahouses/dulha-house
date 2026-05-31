import React, { useEffect } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AnnouncementBar } from './components/AnnouncementBar';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { WhatsAppWidget } from './components/WhatsAppWidget';
import { EventWidget } from './components/EventWidget';
import { RegistrationStarWidget } from './components/RegistrationStarWidget';
import { WelcomeSplash } from './components/WelcomeSplash';
import { SEOHelper } from './components/SEOHelper';

// Views
import { HomeView } from './views/HomeView';
import { CatalogView } from './views/CatalogView';
import { ProductDetailView } from './views/ProductDetailView';
import { BespokeView } from './views/BespokeView';
import { ClientDiaryView } from './views/ClientDiaryView';
import { ContactView } from './views/ContactView';
import { PolicyViews } from './views/PolicyViews';
import { AdminView } from './views/AdminView';
import { AboutView } from './views/AboutView';
import { BrandSenseView } from './views/BrandSenseView';
import { EventsView } from './views/EventsView';
import { AccountView } from './views/AccountView';
import { TrackOrderView } from './views/TrackOrderView';
import { LuckyDrawView } from './views/LuckyDrawView';
import { SeoDiagnoseView } from './views/SeoDiagnoseView';

const AppContent: React.FC = () => {
  const { currentPath, isCartOpen, setIsCartOpen, categories } = useStore();

  // Scroll blocker for Cart Drawer to ensure professional layout integrity
  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isCartOpen]);

  // Handle Isolated Admin Panel Routing
  if (currentPath === '/admin') {
    return <AdminView />;
  }

  // Route Dispatcher

  const renderView = () => {
    // 1. Product Detail Page Matcher
    if (currentPath.startsWith('/product/')) {
      return <ProductDetailView />;
    }

    // 2. Dynamic Catalog Categories Matcher
    const catalogRoutes = [
      '/new-in',
      ...categories.map(c => c.path || `/${c.id}`),
      // support both clean paths and hyphenated versions
      ...categories.map(c => `/${c.name.toLowerCase().replace(/\s+/g, '-')}`)
    ];
    if (catalogRoutes.includes(currentPath)) {
      return <CatalogView />;
    }

    // 3. Service/Functional Pages Matcher
    switch (currentPath) {
      case '/bespoke':
        return <BespokeView />;
      case '/account':
        return <AccountView />;
      case '/track-order':
        return <TrackOrderView />;
      case '/client-diary':
        return <ClientDiaryView />;
      case '/contact':
        return <ContactView />;
      case '/about':
        return <AboutView />;
      case '/brand-sense':
        return <BrandSenseView />;
      case '/events':
        return <EventsView />;
      case '/lucky-draw':
        return <LuckyDrawView />;
      case '/seo-diagnose':
        return <SeoDiagnoseView />;
      case '/privacy-policy':
      case '/shipping-returns':
      case '/terms-of-service':
        return <PolicyViews />;
      case '/':
      default:
        return <HomeView />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-white select-none">
      {/* Dynamic SEO Tag & Structured Schema Engine */}
      <SEOHelper />

      {/* 1. Global Announcement Slider Ticker */}
      <AnnouncementBar />

      {/* 2. Global Header Nav and Sorter tools */}
      <Header />

      {/* 3. Sliding Shopping outfit Drawer */}
      <CartDrawer />

      {/* 4. Dynamic routing Stage */}
      <main className="flex-grow">
        {renderView()}
      </main>

      {/* 5. Floating quick-support WhatsApp Widget to Dawood Bhai in Naqi Arcade */}
      <WhatsAppWidget />

      {/* 5.1. Floating Pakistani Events & Celebration Sales Widget */}
      <EventWidget />

      {/* 5.2. Rotating Registration Star Prompter */}
      <RegistrationStarWidget />

      {/* 5.3. Luxury Welcome Animation / Royal Confetti Intro & Anthem sound system */}
      <WelcomeSplash />

      {/* 6. Footer containing locations and timings */}
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <AppContent />
      </StoreProvider>
    </ErrorBoundary>
  );
}
