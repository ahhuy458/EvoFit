import React, { useState } from 'react';
import { Screen } from '../App';
import Icon from './Icon';
import AddFoodModal from './AddFoodModal';
import { useLanguage } from '../contexts/LanguageContext';

interface BottomNavProps {
  activeScreen: Screen;
  setActiveScreen: (screen: Screen) => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ activeScreen, setActiveScreen }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { t } = useLanguage();

  const navItems: { screen: Screen; label: string; icon: string }[] = [
    { screen: 'Discover', label: t('discover'), icon: 'discover' },
    { screen: 'Diary', label: t('diary'), icon: 'diary' },
    { screen: 'Foods', label: t('foods'), icon: 'foods' },
    { screen: 'More', label: t('more'), icon: 'more' },
  ];

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 max-w-2xl mx-auto bg-white/80 dark:bg-brand-dark-light/80 backdrop-blur-lg border-t border-gray-200 dark:border-gray-800 flex justify-around items-center h-20 z-50">
        {navItems.slice(0, 2).map((item) => (
          <button
            key={item.screen}
            onClick={() => setActiveScreen(item.screen)}
            className={`flex flex-col items-center justify-center w-full transition-colors duration-200 h-full ${
              activeScreen === item.screen ? 'text-brand-primary' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <Icon name={item.icon} className="h-6 w-6 mb-1" />
            <span className="text-xs font-medium">{item.label}</span>
          </button>
        ))}
        
        <div className="relative -top-6">
            <div className="absolute inset-0 bg-brand-primary rounded-full blur-lg opacity-30"></div>
            <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-brand-primary text-white rounded-full h-16 w-16 flex items-center justify-center shadow-lg hover:opacity-90 transition-transform transform hover:scale-105 relative"
                aria-label={t('addFood')}
            >
                <Icon name="add" className="h-8 w-8" />
            </button>
        </div>

        {navItems.slice(2, 4).map((item) => (
          <button
            key={item.screen}
            onClick={() => setActiveScreen(item.screen)}
            className={`flex flex-col items-center justify-center w-full transition-colors duration-200 h-full ${
              activeScreen === item.screen ? 'text-brand-primary' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <Icon name={item.icon} className="h-6 w-6 mb-1" />
            <span className="text-xs font-medium">{item.label}</span>
          </button>
        ))}
      </div>
      <AddFoodModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
};

export default BottomNav;