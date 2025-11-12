import React, { useState } from 'react';
import Icon from '../components/Icon';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import Card from '../components/ui/Card';

interface ProfileScreenProps {
    onBack: () => void;
}

const Toggle: React.FC<{ label: string; enabled: boolean; onToggle: () => void; }> = ({ label, enabled, onToggle }) => (
    <div className="flex items-center justify-between py-3">
        <span className="text-gray-800 dark:text-gray-200">{label}</span>
        <button
            onClick={onToggle}
            className={`relative inline-flex items-center h-7 rounded-full w-12 transition-colors duration-300 ease-in-out focus:outline-none ${
                enabled ? 'bg-brand-primary' : 'bg-gray-200 dark:bg-brand-dark-medium'
            }`}
        >
            <span
                className={`inline-block w-5 h-5 transform bg-white rounded-full transition-transform duration-300 ease-in-out ${
                    enabled ? 'translate-x-6' : 'translate-x-1'
                }`}
            />
        </button>
    </div>
);

const ProfileScreen: React.FC<ProfileScreenProps> = ({ onBack }) => {
    const { user } = useAuth();
    const { t } = useLanguage();
    const [clientManagement, setClientManagement] = useState(false);
    const [customBranding, setCustomBranding] = useState(false);

    return (
        <div className="p-4">
            <header className="flex items-center mb-6 py-4">
                <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-brand-dark-light mr-2">
                    <Icon name="leftArrow" className="h-6 w-6" />
                </button>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('profileAndSettings')}</h1>
            </header>

            <div className="text-center mb-8">
                <div className="w-28 h-28 bg-brand-primary rounded-full mx-auto flex items-center justify-center mb-4 ring-4 ring-brand-primary/20">
                    <Icon name="user" className="h-16 w-16 text-white" />
                </div>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">{user?.name}</h2>
                <p className="text-gray-500 dark:text-gray-400">{user?.email}</p>
            </div>

            <Card>
                <h3 className="text-lg font-semibold text-brand-primary mb-2">{t('professionalSettings')}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{t('professionalSettingsDesc')}</p>
                <div className="divide-y divide-gray-200 dark:divide-gray-700/50">
                    <Toggle 
                        label={t('clientManagement')} 
                        enabled={clientManagement} 
                        onToggle={() => setClientManagement(p => !p)} 
                    />
                    <Toggle 
                        label={t('customBranding')} 
                        enabled={customBranding} 
                        onToggle={() => setCustomBranding(p => !p)} 
                    />
                    <div className="py-2">
                         <button className="w-full text-left text-gray-800 dark:text-gray-200 flex items-center justify-between py-2">
                            <span>{t('manageApiAccess')}</span>
                            <Icon name="rightArrow" className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                        </button>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default ProfileScreen;