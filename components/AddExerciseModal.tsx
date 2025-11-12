import React, { useState, useEffect, useCallback } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import Icon from './Icon';
import { LoggedExercise } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface AddExerciseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (exercise: LoggedExercise) => void;
}

interface Exercise {
    name: string;
    caloriesPerHour: number;
}

const exerciseSchema = {
    type: Type.OBJECT,
    properties: {
        name: { type: Type.STRING, description: "The common name of the exercise." },
        caloriesPerHour: { type: Type.NUMBER, description: "The average number of calories burned per hour for this exercise for a 155-pound (70-kg) person." },
    },
    required: ["name", "caloriesPerHour"]
};

const AddExerciseModal: React.FC<AddExerciseModalProps> = ({ isOpen, onClose, onAdd }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [duration, setDuration] = useState(30);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [exerciseResult, setExerciseResult] = useState<Exercise | null>(null);
    const [manualName, setManualName] = useState('');
    const [manualDuration, setManualDuration] = useState(30);
    const [manualCalories, setManualCalories] = useState(100);
    const [activeTab, setActiveTab] = useState<'Search' | 'Manual'>('Search');
    const { t } = useLanguage();

    const searchExercise = useCallback(async (query: string) => {
        if (!query) return;
        setLoading(true);
        setError(null);
        setExerciseResult(null);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: `Provide a caloric expenditure analysis for the exercise: "${query}". Estimate calories burned per hour for an average-weight person.`,
                config: { responseMimeType: "application/json", responseSchema: exerciseSchema },
            });
            setExerciseResult(JSON.parse(response.text.trim()) as Exercise);
        } catch (e) {
            console.error(e);
            setError("Could not fetch exercise information. Please try again.");
        } finally {
            setLoading(false);
        }
    }, []);
    
    useEffect(() => {
        const handler = setTimeout(() => {
          if (searchTerm && activeTab === 'Search') searchExercise(searchTerm);
        }, 500);
        return () => clearTimeout(handler);
    }, [searchTerm, searchExercise, activeTab]);
    
    const caloriesBurned = exerciseResult ? Math.round((exerciseResult.caloriesPerHour / 60) * duration) : 0;

    const handleAddToDiary = () => {
        if (activeTab === 'Search') {
            if (!exerciseResult) return;
            onAdd({ id: new Date().toISOString(), name: exerciseResult.name, duration, caloriesBurned });
        } else {
             if (!manualName.trim() || manualDuration <= 0 || manualCalories <= 0) {
                setError("Please fill in all fields with valid values.");
                return;
            }
            setError(null);
            onAdd({ id: new Date().toISOString(), name: manualName, duration: manualDuration, caloriesBurned: manualCalories });
        }
        handleClose();
    };
    
     const handleClose = () => {
        setSearchTerm(''); setLoading(false); setError(null); setExerciseResult(null);
        setDuration(30); setManualName(''); setManualDuration(30); setManualCalories(100);
        setActiveTab('Search'); onClose();
    };

    const TabButton: React.FC<{ label: 'Search' | 'Manual'; icon: string; }> = ({ label, icon }) => (
        <button
            onClick={() => { setError(null); setActiveTab(label); }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold border-b-2 transition-colors ${
                activeTab === label ? 'border-brand-primary text-brand-primary' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
        >
            <Icon name={icon} className="h-5 w-5" />
            <span>{t(label.toLowerCase())}</span>
        </button>
    );
    
    const canAdd = (activeTab === 'Search' && !!exerciseResult) || (activeTab === 'Manual' && !!manualName.trim() && manualDuration > 0 && manualCalories > 0);

    return (
        <>
        <div
            className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
            onClick={handleClose}
        ></div>
        <div className={`fixed inset-x-0 bottom-0 bg-white dark:bg-brand-dark-light rounded-t-2xl shadow-xl w-full max-w-2xl mx-auto max-h-[90vh] flex flex-col z-50 transition-transform duration-300 ease-out ${isOpen ? 'translate-y-0' : 'translate-y-full'}`}>
            <header className="p-4 border-b border-gray-200 dark:border-gray-700/50 flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('addExercise')}</h2>
                <button onClick={handleClose} className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"><Icon name="close" className="h-6 w-6" /></button>
            </header>

            <div className="flex border-b border-gray-200 dark:border-gray-700/50">
                <TabButton label="Search" icon="search" />
                <TabButton label="Manual" icon="diary" />
            </div>

            <div className="p-4 flex-grow overflow-y-auto">
                {activeTab === 'Search' && (
                    <>
                        <div className="relative mb-4">
                            <Icon name="search" className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 h-5 w-5" />
                            <input
                                type="text"
                                placeholder={t('searchForExercise')}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-gray-100 dark:bg-brand-dark-medium border border-gray-300 dark:border-gray-700 rounded-xl py-3 pl-11 pr-4 text-gray-900 dark:text-white placeholder-gray-500 focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
                                autoFocus
                            />
                        </div>
                        {loading && (
                            <div className="flex justify-center items-center p-8"><Icon name="spinner" className="h-8 w-8 text-brand-primary animate-spin" /><span className="ml-3 text-gray-600 dark:text-gray-300">{t('searching')}</span></div>
                        )}
                        {exerciseResult && !loading && (
                            <div className="bg-gray-100 dark:bg-brand-dark-medium p-4 rounded-lg">
                               <h3 className="text-lg font-bold text-brand-primary">{exerciseResult.name}</h3>
                               <p className="text-sm text-gray-500 dark:text-gray-400">{exerciseResult.caloriesPerHour} kcal per hour</p>
                               <div className="mt-4 grid grid-cols-2 gap-4">
                                   <div>
                                       <label htmlFor="duration" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('durationMinutes')}</label>
                                       <input id="duration" type="number" value={duration} onChange={(e) => setDuration(Math.max(0, parseInt(e.target.value, 10) || 0))} className="w-full bg-white dark:bg-brand-dark border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                                   </div>
                                   <div className="bg-white dark:bg-brand-dark p-2 rounded-lg flex flex-col justify-center items-center">
                                       <div className="text-2xl font-bold text-gray-900 dark:text-white">{caloriesBurned}</div>
                                       <div className="text-xs text-gray-500 dark:text-gray-400">{t('kcalBurned')}</div>
                                   </div>
                               </div>
                            </div>
                        )}
                    </>
                )}
                {activeTab === 'Manual' && (
                     <div className="space-y-4">
                        <div>
                            <label htmlFor="manualName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('exerciseName')}</label>
                            <input id="manualName" type="text" placeholder="e.g. Brisk Walking" value={manualName} onChange={e => setManualName(e.target.value)} className="w-full bg-gray-100 dark:bg-brand-dark-medium border-gray-300 dark:border-gray-700 rounded-lg py-2 px-3 text-gray-900 dark:text-white" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="manualDuration" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('durationMinutes')}</label>
                                <input id="manualDuration" type="number" value={manualDuration} onChange={e => setManualDuration(Number(e.target.value))} className="w-full bg-gray-100 dark:bg-brand-dark-medium border-gray-300 dark:border-gray-700 rounded-lg py-2 px-3 text-gray-900 dark:text-white" />
                            </div>
                            <div>
                                <label htmlFor="manualCalories" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('kcalBurned')}</label>
                                <input id="manualCalories" type="number" value={manualCalories} onChange={e => setManualCalories(Number(e.target.value))} className="w-full bg-gray-100 dark:bg-brand-dark-medium border-gray-300 dark:border-gray-700 rounded-lg py-2 px-3 text-gray-900 dark:text-white" />
                            </div>
                        </div>
                    </div>
                )}
                {error && <p className="text-center text-red-500 dark:text-red-400 mt-4">{error}</p>}
            </div>
             {canAdd && (
                <footer className="p-4 border-t border-gray-200 dark:border-gray-700/50">
                    <button onClick={handleAddToDiary} className="w-full bg-brand-primary text-white font-bold py-3.5 rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center disabled:opacity-50" disabled={loading}>
                        <Icon name="check" className="h-5 w-5 mr-2" />
                        {t('addToDiary')}
                    </button>
                </footer>
            )}
        </div>
        </>
    );
};

export default AddExerciseModal;