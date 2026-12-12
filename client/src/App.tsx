import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext.tsx';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { LocationProvider } from './context/LocationContext.tsx';
import { CartProvider } from './context/CartContext.tsx';
import { BottomNav } from './components/BottomNav.tsx';
import { VillageSelectorModal } from './components/VillageSelectorModal.tsx';
import { RestaurantConflictModal } from './components/RestaurantConflictModal.tsx';
import { LoginModal } from './components/LoginModal.tsx';
import { GramSetuAuthEntry } from './components/GramSetuAuthEntry.tsx';

// Route-level code-splitting with React.lazy
const HomePage = lazy(() => import('./pages/HomePage.tsx').then(m => ({ default: m.HomePage })));
const RestaurantPage = lazy(() => import('./pages/RestaurantPage.tsx').then(m => ({ default: m.RestaurantPage })));
const CartPage = lazy(() => import('./pages/CartPage.tsx').then(m => ({ default: m.CartPage })));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage.tsx').then(m => ({ default: m.CheckoutPage })));
const OrderTrackingPage = lazy(() => import('./pages/OrderTrackingPage.tsx').then(m => ({ default: m.OrderTrackingPage })));
const OrdersHistoryPage = lazy(() => import('./pages/OrdersHistoryPage.tsx').then(m => ({ default: m.OrdersHistoryPage })));
const SearchPage = lazy(() => import('./pages/SearchPage.tsx').then(m => ({ default: m.SearchPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage.tsx').then(m => ({ default: m.ProfilePage })));
const LoginPage = lazy(() => import('./pages/LoginPage.tsx').then(m => ({ default: m.LoginPage })));

const RestaurantDashboardPage = lazy(() => import('./pages/restaurant/RestaurantDashboardPage.tsx').then(m => ({ default: m.RestaurantDashboardPage })));
const DeliveryDashboardPage = lazy(() => import('./pages/delivery/DeliveryDashboardPage.tsx').then(m => ({ default: m.DeliveryDashboardPage })));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage.tsx').then(m => ({ default: m.AdminDashboardPage })));

const PageLoadingFallback: React.FC = () => (
  <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-3">
    <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
    <p className="text-xs text-gray-500 font-medium animate-pulse">Loading GramSetu...</p>
  </div>
);

const AppContent: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const isOperationalPortal = location.pathname.startsWith('/restaurant') || location.pathname.startsWith('/delivery') || location.pathname.startsWith('/admin');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 space-y-3">
        <div className="w-10 h-10 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        <div className="text-center space-y-1">
          <p className="font-extrabold text-sm text-gray-900">GramSetu</p>
          <p className="text-xs text-gray-500 font-medium">Connecting rural kitchens & deliveries...</p>
        </div>
      </div>
    );
  }

  // If user is not logged in, immediately show the four vertical role cards screen
  if (!isAuthenticated) {
    return <GramSetuAuthEntry />;
  }

  // Once authenticated, render main application layout
  const isFullWidthPage = location.pathname === '/' || isOperationalPortal;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Main Content Area */}
      <main className={isFullWidthPage ? "flex-1 w-full" : "flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6"}>
        <Suspense fallback={<PageLoadingFallback />}>
          <Routes>
            {/* Customer App Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/restaurants/:id" element={<RestaurantPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/orders" element={<OrdersHistoryPage />} />
            <Route path="/orders/:id" element={<OrderTrackingPage />} />
            <Route path="/search" element={<SearchPage />} />
            {/* Authentication & Profile */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/profile" element={<ProfilePage />} />

            {/* Operational Portals */}
            <Route path="/restaurant" element={<RestaurantDashboardPage />} />
            <Route path="/delivery" element={<DeliveryDashboardPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>

      {/* Mobile Bottom Navigation */}
      <BottomNav />

      {/* Modals */}
      <VillageSelectorModal />
      <RestaurantConflictModal />
      <LoginModal />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <LocationProvider>
            <CartProvider>
              <AppContent />
            </CartProvider>
          </LocationProvider>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
};

export default App;
