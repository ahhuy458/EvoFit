import React, { useState } from 'react';
import Icon from '../components/Icon';
import { useTheme, Theme } from '../contexts/ThemeContext';
import SetTargetsModal from '../components/SetTargetsModal';
import { useLanguage, Language, languages } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import Card from '../components/ui/Card';

interface MoreScreenProps {
    onNavigateToProfile: () => void;
}

const ThemeSelector: React.FC = () => {
    const { theme: currentTheme, setTheme, mode, toggleMode } = useTheme();
    const { t } = useLanguage();

    const themes: { name: Theme; color: string; label: string; }[] = [
        { name: 'orange', color: '#FF7A00', label: 'Orange' }, { name: 'blue', color: '#2196F3', label: 'Blue' },
        { name: 'teal', color: '#009688', label: 'Teal' }, { name: 'purple', color: '#9C27B0', label: 'Purple' },
    ];

    return (
        <Card>
            <div className="flex justify-between items-center mb-3">
                <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">{t('themeColor')}</h2>
                <button 
                    onClick={toggleMode}
                    className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-brand-primary"
                >
                    <Icon name={mode === 'dark' ? 'moon' : 'sun'} className="w-5 h-5"/>
                    <span>{mode === 'dark' ? 'Dark' : 'Light'}</span>
                </button>
            </div>
            <div className="flex space-x-4">
                {themes.map(({ name, color, label }) => (
                    <button
                        key={name}
                        onClick={() => setTheme(name)}
                        className={`w-10 h-10 rounded-full focus:outline-none transition-transform transform hover:scale-110 flex items-center justify-center ${
                            currentTheme === name ? 'ring-2 ring-offset-2 ring-offset-white dark:ring-offset-brand-dark-light ring-brand-primary' : ''
                        }`}
                        style={{ backgroundColor: color }}
                        aria-label={`Set theme to ${label}`}
                    >
                        {currentTheme === name && <Icon name="check" className="w-6 h-6 text-white" />}
                    </button>
                ))}
            </div>
        </Card>
    );
};

const LanguageSelector: React.FC = () => {
    const { language: currentLanguage, setLanguage, t } = useLanguage();
    return (
        <Card>
            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">{t('language')}</h2>
            <div className="flex flex-col">
                {languages.map(({ name, label }, index) => (
                     <button
                        key={name}
                        onClick={() => setLanguage(name)}
                        className={`flex items-center justify-between w-full p-3 text-left transition-colors rounded-lg ${
                            currentLanguage === name ? 'bg-brand-primary/10' : 'hover:bg-gray-100 dark:hover:bg-brand-dark-medium'
                        } ${index > 0 ? 'mt-1' : ''}`}
                    >
                        <span className={currentLanguage === name ? 'text-brand-primary font-semibold' : 'text-gray-800 dark:text-gray-200'}>{label}</span>
                        {currentLanguage === name && <Icon name="check" className="w-5 h-5 text-brand-primary" />}
                    </button>
                ))}
            </div>
        </Card>
    );
};

const ListItem: React.FC<{name: string, icon: string, onClick: () => void}> = ({ name, icon, onClick }) => (
    <button onClick={onClick} className="flex justify-between items-center w-full p-4 text-left transition-colors hover:bg-gray-100 dark:hover:bg-brand-dark-medium rounded-lg">
        <div className="flex items-center">
            <Icon name={icon} className="h-6 w-6 text-gray-500 dark:text-gray-400 mr-4" />
            <span className="text-lg text-gray-800 dark:text-gray-200">{name}</span>
        </div>
        <Icon name="rightArrow" className="h-5 w-5 text-gray-400 dark:text-gray-500" />
    </button>
);


const MoreScreen: React.FC<MoreScreenProps> = ({ onNavigateToProfile }) => {
  const [isTargetsModalOpen, setIsTargetsModalOpen] = useState(false);
  const { t } = useLanguage();
  const { logout } = useAuth();

  const menuItems = [
    { name: t('profileAndSettings'), icon: 'user', action: onNavigateToProfile },
    { name: t('targets'), icon: 'foods', action: () => setIsTargetsModalOpen(true) },
    { name: t('goPremium'), icon: 'star', action: () => {} },
    { name: t('help'), icon: 'discover', action: () => {} },
  ];
  return (
    <>
      <div className="p-4 space-y-4">
        <header className="py-4">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{t('more')}</h1>
        </header>
        <Card>
          <nav className="divide-y divide-gray-200 dark:divide-gray-700/50">
            {menuItems.map((item) => <ListItem key={item.name} name={item.name} icon={item.icon} onClick={item.action} />)}
          </nav>
        </Card>
        
        <ThemeSelector />
        <LanguageSelector />
        
        <div className="pt-4">
            <button
                onClick={logout}
                className="w-full flex items-center justify-center gap-3 p-3 bg-white dark:bg-brand-dark-light rounded-lg text-red-500 dark:text-red-400 hover:bg-red-500/10 transition-colors"
            >
                <Icon name="logout" className="h-6 w-6" />
                <span className="text-lg font-semibold">{t('logout')}</span>
            </button>
        </div>
      </div>
      <SetTargetsModal isOpen={isTargetsModalOpen} onClose={() => setIsTargetsModalOpen(false)} />
    </>
  );
};

export default MoreScreen;