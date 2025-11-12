import React, { useState } from 'react';
import Icon from './Icon';
import { useLanguage } from '../contexts/LanguageContext';

interface AddWeightModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { date: string; weight: number }) => void;
}

const AddWeightModal: React.FC<AddWeightModalProps> = ({ isOpen, onClose, onSave }) => {
    const [weight, setWeight] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const { t } = useLanguage();

    const handleSave = () => {
        const weightValue = parseFloat(weight);
        if (!weightValue || weightValue <= 0 || !date) return;
        onSave({ date, weight: weightValue });
        setWeight('');
    };
    
    return (
        <>
            <div
                className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
            ></div>
            <div className={`fixed inset-x-0 bottom-0 bg-white dark:bg-brand-dark-light rounded-t-2xl shadow-xl w-full max-w-2xl mx-auto flex flex-col z-50 transition-transform duration-300 ease-out ${isOpen ? 'translate-y-0' : 'translate-y-full'}`}>
                <header className="p-4 border-b border-gray-200 dark:border-gray-700/50 flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('logWeight')}</h2>
                    <button onClick={onClose} className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
                        <Icon name="close" className="h-6 w-6" />
                    </button>
                </header>
                <div className="p-6 space-y-4">
                     <div>
                        <label htmlFor="weight" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            {t('weightKg')}
                        </label>
                        <input
                            id="weight"
                            type="number"
                            placeholder="e.g., 85.5"
                            value={weight}
                            onChange={(e) => setWeight(e.target.value)}
                            className="w-full bg-gray-100 dark:bg-brand-dark-medium border border-gray-300 dark:border-gray-700 rounded-lg py-2.5 px-3 text-gray-900 dark:text-white focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
                        />
                    </div>
                     <div>
                        <label htmlFor="date" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            {t('date')}
                        </label>
                        <input
                            id="date"
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="w-full bg-gray-100 dark:bg-brand-dark-medium border border-gray-300 dark:border-gray-700 rounded-lg py-2.5 px-3 text-gray-900 dark:text-white focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
                        />
                    </div>
                </div>
                <footer className="p-4 border-t border-gray-200 dark:border-gray-700/50">
                    <button 
                        onClick={handleSave}
                        className="w-full bg-brand-primary text-white font-bold py-3.5 rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center"
                    >
                        <Icon name="check" className="h-5 w-5 mr-2" />
                        {t('saveEntry')}
                    </button>
                </footer>
            </div>
        </>
    );
};

export default AddWeightModal;