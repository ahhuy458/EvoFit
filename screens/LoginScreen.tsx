import React from 'react';
import Icon from '../components/Icon';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';

const LoginScreen: React.FC = () => {
    const { login } = useAuth();
    const { t } = useLanguage();

    const SocialButton: React.FC<{
        provider: 'google' | 'facebook' | 'phone';
        label: string;
        icon: string;
        bgColor: string;
        textColor: string;
        borderColor?: string;
    }> = ({ provider, label, icon, bgColor, textColor, borderColor = 'border-transparent' }) => (
        <button
            onClick={() => login(provider)}
            className={`flex items-center justify-center w-full max-w-sm py-3.5 px-4 rounded-xl font-semibold shadow-md transition-transform transform hover:scale-105 border ${bgColor} ${textColor} ${borderColor}`}
        >
            <Icon name={icon} className="h-6 w-6 mr-3" />
            <span>{label}</span>
        </button>
    );

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-brand-dark flex flex-col items-center justify-center p-4 text-center">
            <div className="mb-10">
                <div className="w-24 h-24 bg-white dark:bg-brand-dark-light rounded-3xl mx-auto flex items-center justify-center mb-6 shadow-lg">
                    <Icon name="diary" className="h-12 w-12 text-brand-primary" />
                </div>
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white mt-4">{t('welcome')}</h1>
                <p className="text-gray-600 dark:text-gray-300 mt-2 max-w-xs mx-auto">{t('loginPrompt')}</p>
            </div>

            <div className="space-y-4 w-full flex flex-col items-center">
                <SocialButton
                    provider="google"
                    label={t('signInWithGoogle')}
                    icon="google"
                    bgColor="bg-white"
                    textColor="text-gray-800"
                />
                <SocialButton
                    provider="facebook"
                    label={t('signInWithFacebook')}
                    icon="facebook"
                    bgColor="bg-[#1877F2]"
                    textColor="text-white"
                />
                 <SocialButton
                    provider="phone"
                    label={t('signInWithPhone')}
                    icon="phone"
                    bgColor="bg-gray-200 dark:bg-brand-dark-light"
                    textColor="text-gray-900 dark:text-white"
                    borderColor="border-gray-300 dark:border-gray-700"
                />
            </div>
            <div className="mt-12 text-xs text-gray-400 dark:text-gray-500 max-w-sm">
                <p>
                    {t('termsIntro')} <a href="#" className="underline hover:text-gray-600 dark:hover:text-gray-400">{t('termsOfService')}</a> {t('and')} <a href="#" className="underline hover:text-gray-600 dark:hover:text-gray-400">{t('privacyPolicy')}</a>.
                </p>
            </div>
        </div>
    );
};

export default LoginScreen;