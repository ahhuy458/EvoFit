import React from 'react';
import Icon from '../components/Icon';
import { useLanguage } from '../contexts/LanguageContext';

const FoodsScreen: React.FC = () => {
  const { t } = useLanguage();
  return (
    <div className="p-4">
      <header className="py-4">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{t('foodDatabase')}</h1>
      </header>
       <div className="relative my-4">
            <Icon name="search" className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 h-5 w-5" />
            <input
                type="text"
                placeholder={t('searchForFood')}
                className="w-full bg-white dark:bg-brand-dark-light border border-gray-300 dark:border-gray-700 rounded-xl py-3 pl-11 pr-4 text-gray-900 dark:text-white placeholder-gray-500 focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
            />
        </div>
      <div className="text-center text-gray-500 dark:text-gray-400 mt-16 p-8">
        <Icon name="foods" className="h-16 w-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
        <p className="mb-2">{t('foodSearchText')}</p>
        <p className="text-sm text-gray-400 dark:text-gray-500">{t('foodSearchHint')}</p>
      </div>
    </div>
  );
};

export default FoodsScreen;