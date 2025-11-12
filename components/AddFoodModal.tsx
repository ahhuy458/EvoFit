import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Food, MealType } from '../types';
import Icon from './Icon';
import ProgressBar from './ProgressBar';
import { useTargets } from '../contexts/TargetsContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';

interface AddFoodModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const foodSchema = {
    type: Type.OBJECT,
    properties: {
        foodName: { type: Type.STRING, description: "The common name of the food item." },
        servingSize: { type: Type.STRING, description: "A common serving size description, e.g., '1 cup' or '100g'." },
        servingWeight: { type: Type.NUMBER, description: "The weight of the serving in grams." },
        calories: { type: Type.NUMBER, description: "Total calories for the given serving size." },
        macros: {
            type: Type.OBJECT,
            properties: {
                protein: { type: Type.OBJECT, properties: { amount: { type: Type.NUMBER }, unit: { type: Type.STRING, description: "e.g., 'g'" }}},
                fat: { type: Type.OBJECT, properties: { amount: { type: Type.NUMBER }, unit: { type: Type.STRING, description: "e.g., 'g'" }}},
                netCarbs: { type: Type.OBJECT, properties: { amount: { type: Type.NUMBER }, unit: { type: Type.STRING, description: "e.g., 'g'" }}},
            }
        },
        nutrients: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING },
                    amount: { type: Type.NUMBER },
                    unit: { type: Type.STRING },
                    percentOfDailyNeeds: { type: Type.NUMBER, description: "Percentage of daily value, if available." },
                },
            },
        },
    },
    required: ["foodName", "servingSize", "servingWeight", "calories", "macros", "nutrients"]
};

declare global {
    interface Window { BarcodeDetector: any; }
}

const CollapsibleSection: React.FC<{ title: string; children: React.ReactNode; defaultOpen?: boolean }> = ({ title, children, defaultOpen = false }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);
    return (
        <div className="bg-gray-100 dark:bg-brand-dark-medium rounded-lg">
            <button onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center p-4 text-left">
                <h4 className="font-semibold text-gray-900 dark:text-white">{title}</h4>
                <Icon name={isOpen ? "upArrow" : "downArrow"} className={`h-5 w-5 text-gray-500 dark:text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && <div className="p-4 border-t border-gray-200 dark:border-gray-700/50">{children}</div>}
        </div>
    );
};

const FoodDetailView: React.FC<{ foodResult: Food; onBack: () => void; }> = ({ foodResult, onBack }) => {
    const [amount, setAmount] = useState(1);
    const [selectedMeal, setSelectedMeal] = useState(MealType.Lunch);
    const { targets } = useTargets();
    const { t } = useLanguage();
    const { mode, toggleMode } = useTheme();

    const servingSizes = useMemo(() => {
        const baseServing = { name: `${foodResult.servingSize} (${foodResult.servingWeight}g)`, weight: foodResult.servingWeight };
        let commonSizes = [
            { name: '1g', weight: 1 },
            { name: '1 oz (28.3g)', weight: 28.35 },
            { name: '100g', weight: 100 },
        ];
        if (!commonSizes.some(s => s.weight === baseServing.weight)) {
            commonSizes.push(baseServing);
        }
        return commonSizes.sort((a,b) => a.weight - b.weight);
    }, [foodResult]);

    const [selectedServingWeight, setSelectedServingWeight] = useState<number>(foodResult.servingWeight);
    
    const getCalculatedValue = (baseValue: number) => {
        if (!foodResult || !selectedServingWeight || !baseValue) return 0;
        const multiplier = (selectedServingWeight * amount) / foodResult.servingWeight;
        return baseValue * multiplier;
    };

    const calculatedCalories = getCalculatedValue(foodResult.calories);
    const calculatedProtein = getCalculatedValue(foodResult.macros.protein.amount);
    const calculatedNetCarbs = getCalculatedValue(foodResult.macros.netCarbs.amount);
    const calculatedFat = getCalculatedValue(foodResult.macros.fat.amount);

    const calculatedMacrosWithUnits = {
        'Energy': { calculated: calculatedCalories, unit: 'kcal' },
        'Protein': { calculated: calculatedProtein, unit: 'g' },
        'Net Carbs': { calculated: calculatedNetCarbs, unit: 'g' },
        'Fat': { calculated: calculatedFat, unit: 'g' },
    };

    const macroData = [
        { name: 'Protein', calories: calculatedProtein * 4, grams: calculatedProtein, color: '#4CAF50' },
        { name: 'Net Carbs', calories: calculatedNetCarbs * 4, grams: calculatedNetCarbs, color: '#2196F3' },
        { name: 'Fat', calories: calculatedFat * 9, grams: calculatedFat, color: '#F44336' },
    ].filter(m => m.calories > 0);

    const FormRow: React.FC<{label: string, children: React.ReactNode}> = ({label, children}) => (
        <div className="flex items-center justify-between py-3 border-b border-gray-200 dark:border-gray-700/50 last:border-b-0">
            <label className="text-gray-600 dark:text-gray-300">{label}</label>
            <div className="w-1/2 flex justify-end">{children}</div>
        </div>
    );

    return (
        <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-white dark:bg-brand-dark">
            <div className="flex items-start justify-between">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white leading-tight flex-1 pr-4">{foodResult.foodName}</h3>
                <div className="flex items-center gap-2">
                    <button onClick={toggleMode} className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-brand-dark-medium">
                        <Icon name={mode === 'dark' ? 'sun' : 'moon'} className="h-6 w-6" />
                    </button>
                    <button onClick={onBack} className="p-1 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
                        <Icon name="close" className="h-6 w-6" />
                    </button>
                </div>
            </div>

            <div className="bg-gray-50 dark:bg-brand-dark-light rounded-lg">
                <div className="p-4">
                    <FormRow label={t('amount')}>
                        <input type="number" value={amount} onChange={e => setAmount(parseFloat(e.target.value) || 0)} className="w-24 bg-white dark:bg-brand-dark border border-gray-300 dark:border-gray-600 rounded-md px-2 py-1 text-right text-gray-900 dark:text-white" />
                    </FormRow>
                    <FormRow label={t('servingSize')}>
                        <select value={selectedServingWeight} onChange={e => setSelectedServingWeight(parseFloat(e.target.value))} className="w-48 bg-white dark:bg-brand-dark border border-gray-300 dark:border-gray-600 rounded-md px-2 py-1 text-gray-900 dark:text-white">
                            {servingSizes.map(s => <option key={s.name} value={s.weight}>{s.name}</option>)}
                        </select>
                    </FormRow>
                     <FormRow label={t('group')}>
                        <select value={selectedMeal} onChange={e => setSelectedMeal(e.target.value as MealType)} className="w-48 bg-white dark:bg-brand-dark border border-gray-300 dark:border-gray-600 rounded-md px-2 py-1 text-gray-900 dark:text-white">
                           {Object.values(MealType).filter(m => m !== MealType.Exercise && m !== MealType.Weight).map(meal => <option key={meal} value={meal}>{t(meal.toLowerCase())}</option>)}
                        </select>
                    </FormRow>
                </div>
            </div>
            
            <CollapsibleSection title={t('energySummary')} defaultOpen={true}>
               <div className="flex items-center gap-6">
                    <div className="relative w-28 h-28 flex-shrink-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={[{value: 1}]} dataKey="value" cx="50%" cy="50%" innerRadius="70%" outerRadius="100%" fill={mode === 'dark' ? '#2C2C2C' : '#E5E7EB'} startAngle={90} endAngle={-270} />
                                <Pie data={macroData} dataKey="calories" nameKey="name" cx="50%" cy="50%" innerRadius="70%" outerRadius="100%" startAngle={90} endAngle={-270} cornerRadius={5}>
                                    {macroData.map((entry) => <Cell key={entry.name} fill={entry.color} stroke={entry.color} />)}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-2xl font-bold text-gray-900 dark:text-white">{Math.round(calculatedCalories)}</span>
                            <span className="text-sm text-gray-500 dark:text-gray-400">kcal</span>
                        </div>
                    </div>
                    <div className="w-full space-y-3 text-sm">
                       {macroData.map(macro => (
                           <div key={macro.name} className="flex items-center justify-between">
                               <div className="flex items-center gap-2">
                                   <div className="w-2 h-2 rounded-full" style={{backgroundColor: macro.color}}></div>
                                   <span className="text-gray-600 dark:text-gray-300">{t(macro.name.toLowerCase().replace(' ', ''))}</span>
                               </div>
                               <div className="text-right">
                                    <span className="font-semibold text-gray-900 dark:text-white">{Math.round(macro.calories)} kcal</span>
                                    <span className="text-xs text-gray-500 dark:text-gray-400 block">{macro.grams.toFixed(1)}g</span>
                               </div>
                           </div>
                       ))}
                    </div>
               </div>
            </CollapsibleSection>
            
            <CollapsibleSection title={t('macronutrientTargets')}>
                <div className="space-y-4">
                    {targets.filter(t => t.name in calculatedMacrosWithUnits).map(target => {
                        const macroData = calculatedMacrosWithUnits[target.name as keyof typeof calculatedMacrosWithUnits];
                        if (!macroData) return null;
                        const progress = target.target > 0 ? (macroData.calculated / target.target) * 100 : 0;
                        
                        const colorMap: { [key: string]: string } = { 'Energy': 'bg-brand-primary', 'Protein': 'bg-brand-green', 'Net Carbs': 'bg-brand-blue', 'Fat': 'bg-brand-red' };

                        return (
                            <div key={target.name}>
                                <div className="flex justify-between text-sm mb-1 font-medium">
                                    <span className="text-gray-800 dark:text-gray-200">{t(target.name.toLowerCase().replace(' ', ''))}</span>
                                    <span className="text-gray-500 dark:text-gray-400">{Math.round(macroData.calculated)} / {target.target} {target.unit}</span>
                                </div>
                                <ProgressBar value={progress} color={colorMap[target.name] || 'bg-brand-primary'} />
                            </div>
                        );
                    })}
                </div>
            </CollapsibleSection>

            <CollapsibleSection title={t('nutrientDetails')}>
                <div className="space-y-1 divide-y divide-gray-200 dark:divide-gray-700/50">
                    {foodResult.nutrients && foodResult.nutrients.length > 0 ? (
                        foodResult.nutrients
                            .sort((a, b) => (b.percentOfDailyNeeds || 0) - (a.percentOfDailyNeeds || 0))
                            .map(nutrient => {
                                const calculatedPercent = getCalculatedValue(nutrient.percentOfDailyNeeds);
                                let progressBarColor = 'bg-brand-blue'; // Default: under target
                                if (calculatedPercent >= 90 && calculatedPercent <= 110) {
                                    progressBarColor = 'bg-brand-green'; // Good: near target
                                } else if (calculatedPercent > 110) {
                                    progressBarColor = 'bg-brand-accent'; // Warning: over target
                                }

                                return (
                                    <div key={nutrient.name} className="py-2.5">
                                        <div className="flex justify-between items-baseline mb-1.5">
                                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{nutrient.name}</span>
                                            <div className="text-sm">
                                                <span className="font-semibold text-gray-900 dark:text-white">
                                                    {getCalculatedValue(nutrient.amount).toLocaleString(undefined, {
                                                        minimumFractionDigits: 0,
                                                        maximumFractionDigits: 2,
                                                    })}
                                                </span>
                                                <span className="text-gray-500 dark:text-gray-400 ml-1">{nutrient.unit}</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <ProgressBar value={calculatedPercent} color={progressBarColor} />
                                            <span className="w-12 text-right text-xs font-medium text-gray-600 dark:text-gray-300">
                                                {Math.round(calculatedPercent)}% DV
                                            </span>
                                        </div>
                                    </div>
                                );
                            })
                    ) : (
                        <p className="text-gray-500 dark:text-gray-400 text-sm text-center py-2">{t('noNutrientDetails')}</p>
                    )}
                </div>
            </CollapsibleSection>
        </div>
    );
};


const AddFoodModal: React.FC<AddFoodModalProps> = ({ isOpen, onClose }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [foodResult, setFoodResult] = useState<Food | null>(null);
    const [isScanning, setIsScanning] = useState(false);
    const [activeTab, setActiveTab] = useState<'Search' | 'Scan'>('Search');
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const detectionIntervalRef = useRef<number | null>(null);
    const { t } = useLanguage();
    const { mode, toggleMode } = useTheme();
    
    const stopScanner = useCallback(() => {
        if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current);
        if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
        detectionIntervalRef.current = null;
        streamRef.current = null;
        setIsScanning(false);
    }, []);

    const searchFood = useCallback(async (query: string) => {
        if (!query) return;
        setLoading(true);
        setError(null);
        setFoodResult(null);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const prompt = query.match(/^[0-9]{12,13}$/)
                ? `Provide a detailed nutritional analysis for the food item with barcode (UPC or EAN) "${query}".`
                : `Provide a detailed nutritional analysis for a standard serving of "${query}".`;
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: `${prompt} Use a trusted, lab-analyzed food database like NCCDB as your source.`,
                config: { responseMimeType: "application/json", responseSchema: foodSchema },
            });
            setFoodResult(JSON.parse(response.text.trim()) as Food);
        } catch (e) {
            console.error(e);
            setError(t('addFoodError'));
        } finally {
            setLoading(false);
        }
    }, [t]);
    
    const drawBoundingBox = (barcode: any) => {
        if (!canvasRef.current || !videoRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const video = videoRef.current;
        if (!ctx || !video) return;
    
        // Match canvas resolution to video stream resolution
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        ctx.strokeStyle = 'var(--color-brand-primary)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        const { x, y, width, height } = barcode.boundingBox;
        ctx.rect(x, y, width, height);
        ctx.stroke();
    
        // Clear the box after a short delay
        setTimeout(() => {
            if(canvasRef.current) {
                const currentCtx = canvasRef.current.getContext('2d');
                if (currentCtx) {
                    currentCtx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
                }
            }
        }, 300);
    };

    const startScanner = async () => {
        if (!('BarcodeDetector' in window)) {
            setError(t('barcodeNotSupported'));
            return;
        }
        setIsScanning(true);
        setError(null);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
            streamRef.current = stream;
            if (videoRef.current) videoRef.current.srcObject = stream;

            const barcodeDetector = new window.BarcodeDetector({ formats: ['ean_13', 'upc_a'] });
            detectionIntervalRef.current = window.setInterval(async () => {
                if (videoRef.current && !videoRef.current.paused && videoRef.current.readyState >= 3) {
                    try {
                        const barcodes = await barcodeDetector.detect(videoRef.current);
                        if (barcodes.length > 0) {
                            drawBoundingBox(barcodes[0]);
                            stopScanner();
                            setSearchTerm(barcodes[0].rawValue);
                        }
                    } catch (e) { console.error("Barcode detection failed:", e); }
                }
            }, 300);
        } catch (err) {
            console.error("Could not start camera.", err);
            setError(t('cameraError'));
            setIsScanning(false);
        }
    };

    useEffect(() => {
        if (searchTerm && !foodResult) searchFood(searchTerm);
    }, [searchTerm, searchFood, foodResult]);

    useEffect(() => () => stopScanner(), [stopScanner]);

    const handleModalClose = () => {
        stopScanner();
        setSearchTerm('');
        setFoodResult(null);
        setError(null);
        setActiveTab('Search');
        onClose();
    };

    const handleAddToDiary = () => {
        console.log("Adding food:", foodResult);
        handleModalClose();
    };

    if (!isOpen) return null;

    return (
        <>
            <div
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 animate-fadeIn"
                onClick={handleModalClose}
            ></div>
            <div className="fixed inset-x-0 bottom-0 bg-white dark:bg-brand-dark-light rounded-t-2xl shadow-xl w-full max-w-2xl mx-auto max-h-[90vh] flex flex-col z-50 animate-slideInUp">
                {!foodResult ? (
                    <>
                        <header className="p-4 border-b border-gray-200 dark:border-gray-700/50 flex justify-between items-center">
                            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('addFood')}</h2>
                             <div className="flex items-center gap-2">
                                <button onClick={toggleMode} className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-brand-dark-medium">
                                    <Icon name={mode === 'dark' ? 'sun' : 'moon'} className="h-6 w-6" />
                                </button>
                                <button onClick={handleModalClose} className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
                                    <Icon name="close" className="h-6 w-6" />
                                </button>
                            </div>
                        </header>
                        <div className="flex border-b border-gray-200 dark:border-gray-700/50">
                            {['Search', 'Scan'].map(tab => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab as 'Search' | 'Scan')}
                                    className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold border-b-2 transition-colors ${
                                        activeTab === tab ? 'border-brand-primary text-brand-primary' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                    }`}
                                >
                                    <Icon name={tab === 'Search' ? 'search' : 'barcode'} className="h-5 w-5" />
                                    <span>{t(tab.toLowerCase())}</span>
                                </button>
                            ))}
                        </div>
                        <div className="p-4 flex-grow overflow-y-auto">
                            {activeTab === 'Search' && (
                                <form onSubmit={(e) => { e.preventDefault(); searchFood(searchTerm); }}>
                                    <div className="relative">
                                        <Icon name="search" className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
                                        <input
                                            type="text"
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            placeholder={t('searchForFood')}
                                            className="w-full bg-gray-100 dark:bg-brand-dark-medium border border-gray-300 dark:border-gray-700 rounded-xl py-3 pl-11 pr-4 text-gray-900 dark:text-white placeholder-gray-500 focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
                                            autoFocus
                                        />
                                    </div>
                                </form>
                            )}
                            {activeTab === 'Scan' && (
                                <div className="text-center">
                                    <div className="relative w-full max-w-sm mx-auto aspect-video bg-gray-200 dark:bg-gray-900 rounded-lg overflow-hidden mb-4 border-2 border-dashed border-gray-400 dark:border-gray-600">
                                        <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                                        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
                                        <div className="absolute inset-0 bg-black/20 pointer-events-none"></div>
                                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4/5 h-2/5 border-2 border-white/50 rounded-lg"></div>
                                    </div>
                                    {!isScanning ? (
                                        <button onClick={startScanner} className="bg-brand-primary text-white font-bold py-3 px-6 rounded-xl hover:opacity-90 transition-opacity">
                                            {t('scanBarcode')}
                                        </button>
                                    ) : (
                                        <button onClick={stopScanner} className="bg-brand-accent text-white font-bold py-3 px-6 rounded-xl hover:opacity-90 transition-opacity">
                                            {t('cancel')}
                                        </button>
                                    )}
                                     <p className="text-sm text-gray-500 dark:text-gray-400 mt-3 max-w-xs mx-auto">{t('scanBarcodeDescription')}</p>
                                </div>
                            )}
                             {loading && (
                                <div className="text-center p-8 space-y-3">
                                    <Icon name="spinner" className="h-10 w-10 text-brand-primary animate-spin mx-auto" />
                                    <p className="text-gray-600 dark:text-gray-300">{t('analyzing')}</p>
                                </div>
                            )}
                            {error && <p className="text-center text-red-500 dark:text-red-400 mt-4">{error}</p>}
                        </div>
                    </>
                ) : (
                    <FoodDetailView foodResult={foodResult} onBack={() => { setFoodResult(null); setSearchTerm(''); }} />
                )}

                {foodResult && (
                    <footer className="p-4 border-t border-gray-200 dark:border-gray-700/50 bg-white dark:bg-brand-dark-light">
                        <button
                            onClick={handleAddToDiary}
                            className="w-full bg-brand-primary text-white font-bold py-3.5 rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center"
                        >
                            <Icon name="check" className="h-5 w-5 mr-2" />
                            {t('addToDiary')}
                        </button>
                    </footer>
                )}
            </div>
             <style>{`
                @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
                .animate-fadeIn { animation: fadeIn 0.3s ease-out forwards; }
                @keyframes slideInUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
                .animate-slideInUp { animation: slideInUp 0.3s ease-out forwards; }
            `}</style>
        </>
    );
};

export default AddFoodModal;