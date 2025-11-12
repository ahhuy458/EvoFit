import React, { useState } from 'react';
import BottomNav from './components/BottomNav';
import DiaryScreen from './screens/DiaryScreen';
import DiscoverScreen from './screens/DiscoverScreen';
import FoodsScreen from './screens/FoodsScreen';
import MoreScreen from './screens/MoreScreen';
import LoginScreen from './screens/LoginScreen';
import ProfileScreen from './screens/ProfileScreen';
import { ThemeProvider } from './contexts/ThemeContext';
import { TargetsProvider } from './contexts/TargetsContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';

export type Screen = 'Discover' | 'Diary' | 'Foods' | 'More';

const AppContent: React.FC = () => {
  const { user } = useAuth();
  const [activeScreen, setActiveScreen] = useState<Screen>('Diary');
  const [showProfile, setShowProfile] = useState(false);

  const renderScreen = () => {
    if (showProfile) {
        return <ProfileScreen onBack={() => setShowProfile(false)} />;
    }
    switch (activeScreen) {
      case 'Discover':
        return <DiscoverScreen />;
      case 'Diary':
        return <DiaryScreen />;
      case 'Foods':
        return <FoodsScreen />;
      case 'More':
        return <MoreScreen onNavigateToProfile={() => setShowProfile(true)} />;
      default:
        return <DiaryScreen />;
    }
  };

  if (!user) {
    return <LoginScreen />;
  }
  
  return (
    <div className="bg-gray-100 dark:bg-brand-dark min-h-screen text-gray-800 dark:text-gray-200 font-sans flex flex-col items-center">
      <div className="w-full max-w-2xl flex-grow">
        <main className="flex-grow pb-24">
          {renderScreen()}
        </main>
        {!showProfile && <BottomNav activeScreen={activeScreen} setActiveScreen={setActiveScreen} />}
      </div>
    </div>
  );
}

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <TargetsProvider>
            <AppContent />
          </TargetsProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default App;