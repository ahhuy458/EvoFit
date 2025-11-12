import React, { useState, useEffect } from 'react';
import Icon from './Icon';
import { NutrientTarget } from '../types';
import { useTargets } from '../contexts/TargetsContext';
import { useLanguage } from '../contexts/LanguageContext';

interface SetTargetsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SetTargetsModal: React.FC<SetTargetsModalProps> = ({ isOpen, onClose }) => {
    const { targets, setTargets } = useTargets();
    const [localTargets, setLocalTargets] = useState<NutrientTarget[]>([]);
    const { t } = useLanguage();

    useEffect(() => {
        if (isOpen) {
            setLocalTargets(JSON.parse(JSON.stringify(targets)));
        }
    }, [isOpen, targets]);

    const handleTargetChange = (name: string, value: string) => {
        const numericValue = parseInt(value, 10) || 0;
        setLocalTargets(prevTargets =>
            prevTargets.map(t => t.name === name ? { ...t, target: numericValue } : t)
        );
    };

    const handleSave = () => {
        setTargets(localTargets);
        onClose();
    };
    
    return (
        <>
            <div
                className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
            ></div>
            <div className={`fixed inset-x-0 bottom-0 bg-white dark:bg-brand-dark-light rounded-t-2xl shadow-xl w-full max-w-2xl mx-auto flex flex-col z-50 transition-transform duration-300 ease-out ${isOpen ? 'translate-y-0' : 'translate-y-full'}`}>
                <header className="p-4 border-b border-gray-200 dark:border-gray-700/50 flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('setDailyGoals')}</h2>
                    <button onClick={onClose} className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
                        <Icon name="close" className="h-6 w-6" />
                    </button>
                </header>
                <div className="p-6 space-y-6">
                    {(['Energy', 'Protein', 'Net Carbs', 'Fat'] as const).map(targetName => {
                        const target = localTargets.find(t => t.name === targetName);
                        if (!target) return null;
                        
                        const configs = {
                            Energy: { min: 1000, max: 5000, step: 10 },
                            Protein: { min: 20, max: 300, step: 1 },
                            'Net Carbs': { min: 20, max: 500, step: 1 },
                            Fat: { min: 20, max: 200, step: 1 },
                        };
                        const config = configs[targetName];

                        return (
                            <div key={target.name}>
                                <label htmlFor={target.name} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    {t(target.name.toLowerCase().replace(' ', ''))} ({target.target.toLocaleString()} {target.unit})
                                </label>
                                <input
                                    id={target.name}
                                    type="range"
                                    min={config.min}
                                    max={config.max}
                                    step={config.step}
                                    value={target.target}
                                    onChange={(e) => handleTargetChange(target.name, e.target.value)}
                                    className="w-full h-2 bg-gray-200 dark:bg-brand-dark-medium rounded-lg appearance-none cursor-pointer"
                                />
                            </div>
                        )
                    })}
                </div>
                <footer className="p-4 border-t border-gray-200 dark:border-gray-700/50">
                    <button
                        onClick={handleSave}
                        className="w-full bg-brand-primary text-white font-bold py-3.5 rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center"
                    >
                        <Icon name="check" className="h-5 w-5 mr-2" />
                        {t('saveGoals')}
                    </button>
                </footer>
            </div>
            <style>{`
                input[type=range]::-webkit-slider-thumb {
                    -webkit-appearance: none; appearance: none;
                    width: 24px; height: 24px;
                    background: var(--color-brand-primary);
                    cursor: pointer; border-radius: 50%;
                }
                input[type=range]::-moz-range-thumb {
                    width: 24px; height: 24px;
                    background: var(--color-brand-primary);
                    cursor: pointer; border-radius: 50%;
                }
            `}</style>
        </>
    );
};

export default SetTargetsModal;