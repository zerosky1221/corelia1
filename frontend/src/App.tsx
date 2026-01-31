import { Routes, Route } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { ThemeProvider } from './contexts/ThemeContext';
import { TonConnectProvider } from './contexts/TonConnectContext';
import { useAuthStore } from './store/authStore';

// Pages
import { SplashScreen } from './pages/SplashScreen';
import { HomeScreen } from './pages/HomeScreen';
import { MarketplaceScreen } from './pages/MarketplaceScreen';
import { ProfileScreen } from './pages/ProfileScreen';
import { WalletConnect } from './pages/WalletConnect';
import { Verification } from './pages/Verification';
import { DocumentUpload } from './pages/DocumentUpload';

// Asset pages
import { AssetCreateScreen } from './pages/AssetCreateScreen';
import AssetDetails from './pages/AssetDetails';
import AssetEdit from './pages/AssetEdit';

// Deal pages
import { DealBuilder } from './pages/deal/DealBuilder';
import { InitiateDeal } from './pages/deal/InitiateDeal';
import { DealVerification } from './pages/deal/DealVerification';
import { FinalConfirmation } from './pages/deal/FinalConfirmation';
import { DealSuccess } from './pages/deal/DealSuccess';
import DealDetails from './pages/DealDetails';
import Deals from './pages/Deals';

// Profile pages
import ProfileAssets from './pages/ProfileAssets';
import ProfileTransactions from './pages/ProfileTransactions';
import UserProfile from './pages/UserProfile';

// Auction pages
import { AuctionsListScreen } from './pages/AuctionsListScreen';
import { AuctionDetailScreen } from './pages/AuctionDetailScreen';
import { CreateAuctionScreen } from './pages/CreateAuctionScreen';

// Notifications
import Notifications from './pages/Notifications';

import NotFound from './pages/NotFound';

function AppContent() {
  const { init, isInitialized } = useAuthStore();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    init();
  }, [init]);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  if (showSplash || !isInitialized) {
    return <SplashScreen />;
  }

  return (
    <div className="app-container">
      <Routes>
        {/* Main */}
        <Route path="/" element={<HomeScreen />} />
        <Route path="/marketplace" element={<MarketplaceScreen />} />
        <Route path="/profile" element={<ProfileScreen />} />

        {/* Wallet & Verification */}
        <Route path="/wallet/connect" element={<WalletConnect />} />
        <Route path="/verification" element={<Verification />} />
        <Route path="/verification/:type" element={<DocumentUpload />} />

        {/* Assets */}
        <Route path="/asset/create" element={<AssetCreateScreen />} />
        <Route path="/asset/:id" element={<AssetDetails />} />
        <Route path="/asset/:id/edit" element={<AssetEdit />} />

        {/* Deal Flow */}
        <Route path="/new-deal" element={<DealBuilder />} />
        <Route path="/deal/create" element={<DealBuilder />} />
        <Route path="/deal/initiate/:assetId" element={<InitiateDeal />} />
        <Route path="/deal/:id/verification" element={<DealVerification />} />
        <Route path="/deal/:id/confirm" element={<FinalConfirmation />} />
        <Route path="/deal/success" element={<DealSuccess />} />
        <Route path="/deal/:id" element={<DealDetails />} />
        <Route path="/deals" element={<Deals />} />

        {/* Profile */}
        <Route path="/profile/assets" element={<ProfileAssets />} />
        <Route path="/profile/transactions" element={<ProfileTransactions />} />
        <Route path="/user/:id" element={<UserProfile />} />

        {/* Auctions */}
        <Route path="/auctions" element={<AuctionsListScreen />} />
        <Route path="/auctions/create" element={<CreateAuctionScreen />} />
        <Route path="/auctions/:id" element={<AuctionDetailScreen />} />

        {/* Notifications */}
        <Route path="/notifications" element={<Notifications />} />

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <TonConnectProvider>
        <AppContent />
      </TonConnectProvider>
    </ThemeProvider>
  );
}
