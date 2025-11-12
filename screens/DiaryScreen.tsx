import React, { useState, useMemo } from 'react';
import Icon from '../components/Icon';
import ProgressBar from '../components/ProgressBar';
import { MealType, WeightEntry, DiaryEntry, Food, LoggedExercise } from '../types';
import AddExerciseModal from '../components/AddExerciseModal';
import AddWeightModal from '../components/AddWeightModal';
import WeightChart from '../components/WeightChart';
import { useTargets } from '../contexts/TargetsContext';
import { useLanguage } from '../contexts/LanguageContext';
import DonutChart from '../components/DonutChart';
import Card from '../components/ui/Card';

const mockWeightEntries: WeightEntry[] = [
    { id: '1', date: '2023-10-01', weight: 85.5 }, { id: '2', date: '2023-10-08', weight: 85.1 }, { id: '3', date: '2023-10-15', weight: 84.9 },
    { id: '4', date: '2023-10-22', weight: 84.5 }, { id: '5', date: '2023-10-29', weight: 84.6 }, { id: '6', date: '2023-11-05', weight: 84.2 },
];
const mockFoods: { [key: string]: Food } = {
    oats: { foodName: 'Oats, Rolled', servingSize: '1 cup', servingWeight: 81, calories: 307, macros: { protein: { amount: 11, unit: 'g' }, fat: { amount: 5.3, unit: 'g' }, netCarbs: { amount: 55, unit: 'g' } }, nutrients: [] },
    chicken: { foodName: 'Chicken Breast, Grilled', servingSize: '100g', servingWeight: 100, calories: 165, macros: { protein: { amount: 31, unit: 'g' }, fat: { amount: 3.6, unit: 'g' }, netCarbs: { amount: 0, unit: 'g' } }, nutrients: [] },
    rice: { foodName: 'White Rice, Cooked', servingSize: '1 cup', servingWeight: 158, calories: 205, macros: { protein: { amount: 4.3, unit: 'g' }, fat: { amount: 0.4, unit: 'g' }, netCarbs: { amount: 45, unit: 'g' } }, nutrients: [] }
};
const mockDiaryEntries: DiaryEntry[] = [
    { id: 'de1', food: mockFoods.oats, servings: 1.5, mealType: MealType.Breakfast }, { id: 'de2', food: mockFoods.chicken, servings: 2, mealType: MealType.Lunch }, { id: 'de3', food: mockFoods.rice, servings: 1, mealType: MealType.Lunch },
];
const mockExercises: LoggedExercise[] = [
    { id: 'ex1', name: 'Running, Treadmill', duration: 30, caloriesBurned: 350 }, { id: 'ex2', name: 'Weight Lifting, General', duration: 60, caloriesBurned: 220 },
];

const EnergySummary: React.FC<{ totals: any; targets: any; }> = ({ totals, targets }) => {
    const { t } = useLanguage();
    const energyTarget = targets.find((t: any) => t.name === 'Energy');
    const consumed = totals.Energy + totals.Burned;
    const net = totals.Energy;
    
    const macros = [
        { name: 'Protein', color: 'bg-brand-green', data: targets.find((t: any) => t.name === 'Protein')},
        { name: 'Net Carbs', color: 'bg-brand-blue', data: targets.find((t: any) => t.name === 'Net Carbs')},
        { name: 'Fat', color: 'bg-brand-red', data: targets.find((t: any) => t.name === 'Fat')},
    ];

    return (
        <Card>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                <div className="h-40 w-40 mx-auto">
                    <DonutChart value={net} total={energyTarget?.target || 2000} color="var(--color-brand-primary)" label="kcal" />
                </div>
                <div className="space-y-4">
                    <div className="flex justify-around text-center">
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{t('consumed')}</p>
                            <p className="text-lg font-bold text-gray-900 dark:text-white">{Math.round(consumed)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{t('burned')}</p>
                            <p className="text-lg font-bold text-gray-900 dark:text-white">{Math.round(totals.Burned)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{t('goal')}</p>
                            <p className="text-lg font-bold text-gray-900 dark:text-white">{energyTarget?.target}</p>
                        </div>
                    </div>
                    {macros.map(macro => {
                        if (!macro.data) return null;
                        const percentage = macro.data.target > 0 ? Math.round((macro.data.current / macro.data.target) * 100) : 0;
                        return (
                            <div key={macro.name}>
                                <div className="flex justify-between items-center mb-1 text-sm">
                                    <span className="font-medium text-gray-700 dark:text-gray-300">{t(macro.name.toLowerCase().replace(' ', ''))}</span>
                                    <span className="text-gray-500 dark:text-gray-400">{macro.data.current} / {macro.data.target}{macro.data.unit}</span>
                                </div>
                                <ProgressBar value={percentage} color={macro.color} />
                            </div>
                        )
                    })}
                </div>
            </div>
        </Card>
    );
};

const DiaryHeader: React.FC<{ currentDate: Date; onPrevDay: () => void; onNextDay: () => void; }> = ({ currentDate, onPrevDay, onNextDay }) => {
    const { t, language } = useLanguage();
    const formatDateTitle = (date: Date) => {
        const today = new Date();
        const yesterday = new Date();
        yesterday.setDate(today.getDate() - 1);
        const isSameDay = (d1: Date, d2: Date) => d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth() && d1.getDate() === d2.getDate();
        if (isSameDay(date, today)) return t("today");
        if (isSameDay(date, yesterday)) return t("yesterday");
        return date.toLocaleDateString(language, { weekday: 'long' });
    };
    return (
        <div className="flex items-center justify-between p-4 bg-gray-100 dark:bg-brand-dark sticky top-0 z-10">
            <button onClick={onPrevDay} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-brand-dark-light" aria-label={t('prevDay')}><Icon name="leftArrow" className="h-6 w-6" /></button>
            <div className="text-center">
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">{formatDateTitle(currentDate)}</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">{currentDate.toLocaleDateString(language, { month: 'long', day: 'numeric' })}</p>
            </div>
            <button onClick={onNextDay} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-brand-dark-light" aria-label={t('nextDay')}><Icon name="rightArrow" className="h-6 w-6" /></button>
        </div>
    );
};

const WATER_TARGET = 8;
const GLASS_SIZE_ML = 250;
const WaterIntakeCard: React.FC<{ intake: number; onAdd: () => void; onRemove: () => void; }> = ({ intake, onAdd, onRemove }) => {
    const { t } = useLanguage();
    return (
        <Card>
            <div className="flex justify-between items-center mb-3">
                <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{t('water')}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{intake * GLASS_SIZE_ML} / {WATER_TARGET * GLASS_SIZE_ML} mL</p>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={onRemove} className="bg-gray-200 dark:bg-brand-dark p-2 rounded-full hover:bg-gray-300 dark:hover:bg-brand-dark-medium disabled:opacity-50" disabled={intake === 0} aria-label={t('removeWater')}><Icon name="remove" className="h-5 w-5" /></button>
                    <span className="text-lg font-bold w-10 text-center">{intake}</span>
                    <button onClick={onAdd} className="bg-gray-200 dark:bg-brand-dark p-2 rounded-full hover:bg-gray-300 dark:hover:bg-brand-dark-medium disabled:opacity-50" disabled={intake >= WATER_TARGET * 2} aria-label={t('addWater')}><Icon name="add" className="h-5 w-5" /></button>
                </div>
            </div>
            <div className="flex justify-center gap-2 flex-wrap">
                {Array.from({ length: WATER_TARGET }).map((_, i) => (
                    <Icon key={i} name="water" className={`h-8 w-8 transition-colors ${i < intake ? 'text-brand-blue' : 'text-gray-300 dark:text-gray-600'}`} />
                ))}
            </div>
        </Card>
    );
};

const DiaryMealSection: React.FC<{ mealType: MealType; subtitle: string; children?: React.ReactNode; }> = ({mealType, subtitle, children}) => {
    const [isOpen, setIsOpen] = useState(true);
    const { t } = useLanguage();
    const hasChildren = React.Children.count(children) > 0;
    return (
        <Card>
            <button onClick={() => setIsOpen(!isOpen)} className="w-full flex items-center justify-between text-left">
                <div className="flex items-center gap-4">
                    <Icon name={mealType === MealType.Exercise ? "fire" : "diary"} className="h-6 w-6 text-brand-primary" />
                     <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{t(mealType.toLowerCase())}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
                     </div>
                </div>
                <Icon name={isOpen ? "upArrow" : "downArrow"} className={`h-5 w-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && hasChildren && (
                <div className="pt-4 mt-4 border-t border-gray-200 dark:border-gray-700/50 space-y-2">
                    {children}
                </div>
            )}
        </Card>
    );
};

const DiaryScreen: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isExerciseModalOpen, setExerciseModalOpen] = useState(false);
  const [isWeightModalOpen, setWeightModalOpen] = useState(false);
  const [waterIntake, setWaterIntake] = useState(4);
  const [weightEntries, setWeightEntries] = useState<WeightEntry[]>(mockWeightEntries);
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>(mockDiaryEntries);
  const [exercises, setExercises] = useState<LoggedExercise[]>(mockExercises);
  const { targets: nutrientTargetsFromContext } = useTargets();
  const { t, language } = useLanguage();

  const nutrientTotals = useMemo(() => {
    const totals = { Energy: 0, Protein: 0, 'Net Carbs': 0, Fat: 0, Burned: 0 };
    diaryEntries.forEach(entry => {
        const multiplier = entry.servings;
        totals.Energy += entry.food.calories * multiplier;
        totals.Protein += entry.food.macros.protein.amount * multiplier;
        totals['Net Carbs'] += entry.food.macros.netCarbs.amount * multiplier;
        totals.Fat += entry.food.macros.fat.amount * multiplier;
    });
    exercises.forEach(ex => totals.Burned += ex.caloriesBurned);
    totals.Energy -= totals.Burned;
    return totals;
  }, [diaryEntries, exercises]);

  const displayTargets = useMemo(() => nutrientTargetsFromContext.map(target => ({
      ...target,
      current: Math.round(nutrientTotals[target.name as keyof typeof nutrientTotals] || 0)
  })), [nutrientTargetsFromContext, nutrientTotals]);

  const sortedWeightEntries = useMemo(() => [...weightEntries].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()), [weightEntries]);
  
  const handleAddExercise = (exercise: LoggedExercise) => setExercises(prev => [...prev, exercise]);
  const handleSaveWeight = (entry: { date: string, weight: number }) => setWeightEntries(prev => [...prev, { id: new Date().toISOString(), ...entry }]);

  const entriesByMeal = useMemo(() => {
    const grouped: { [key in MealType]?: DiaryEntry[] } = {};
    diaryEntries.forEach(entry => {
        if (!grouped[entry.mealType]) grouped[entry.mealType] = [];
        grouped[entry.mealType]!.push(entry);
    });
    return grouped;
  }, [diaryEntries]);

  const getMealSummary = (mealType: MealType) => {
      const items = diaryEntries.filter(e => e.mealType === mealType);
      if (items.length === 0) return t('noItemsLogged');
      const cals = items.reduce((sum, item) => sum + item.food.calories * item.servings, 0);
      return `${Math.round(cals)} kcal`;
  };
    
  const exerciseSummary = useMemo(() => `${Math.round(nutrientTotals.Burned)} ${t('kcalBurned')}`, [nutrientTotals.Burned, t]);

  const changeDay = (offset: number) => setCurrentDate(d => { const n = new Date(d); n.setDate(n.getDate() + offset); return n; });
  const lastWeight = sortedWeightEntries.length > 0 ? sortedWeightEntries[sortedWeightEntries.length - 1] : null;

  return (
    <>
        <DiaryHeader currentDate={currentDate} onPrevDay={() => changeDay(-1)} onNextDay={() => changeDay(1)} />
        <div className="p-4 space-y-4">
            <EnergySummary totals={nutrientTotals} targets={displayTargets} />
            <WaterIntakeCard intake={waterIntake} onAdd={() => setWaterIntake(p => p + 1)} onRemove={() => setWaterIntake(p => Math.max(0, p - 1))} />
            
            { [MealType.Breakfast, MealType.Lunch, MealType.Dinner, MealType.Snacks].map(mealType => (
                <DiaryMealSection key={mealType} mealType={mealType} subtitle={getMealSummary(mealType)}>
                    {(entriesByMeal[mealType] || []).map(entry => (
                        <div key={entry.id} className="flex justify-between items-center bg-gray-50 dark:bg-brand-dark p-3 rounded-lg">
                           <div>
                               <p className="font-semibold text-gray-900 dark:text-white">{entry.food.foodName}</p>
                               <p className="text-sm text-gray-500 dark:text-gray-400">{entry.servings} serving(s)</p>
                           </div>
                           <p className="font-semibold text-gray-900 dark:text-white">{Math.round(entry.food.calories * entry.servings)} kcal</p>
                        </div>
                   ))}
                </DiaryMealSection>
            ))}

            <DiaryMealSection mealType={MealType.Exercise} subtitle={exerciseSummary}>
                 {exercises.map(ex => (
                    <div key={ex.id} className="flex justify-between items-center bg-gray-50 dark:bg-brand-dark p-3 rounded-lg">
                       <div>
                           <p className="font-semibold text-gray-900 dark:text-white">{ex.name}</p>
                           <p className="text-sm text-gray-500 dark:text-gray-400">{ex.duration} min</p>
                       </div>
                       <p className="font-semibold text-gray-900 dark:text-white">{ex.caloriesBurned} kcal</p>
                    </div>
                ))}
            </DiaryMealSection>
             <Card>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{t('weight')}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{lastWeight ? t('lastWeight', lastWeight.weight, new Date(lastWeight.date).toLocaleDateString(language)) : t('noWeightEntries')}</p>
                <WeightChart data={sortedWeightEntries} />
            </Card>
        </div>
        <AddExerciseModal isOpen={isExerciseModalOpen} onClose={() => setExerciseModalOpen(false)} onAdd={handleAddExercise} />
        <AddWeightModal isOpen={isWeightModalOpen} onClose={() => setWeightModalOpen(false)} onSave={handleSaveWeight} />
    </>
  );
};

export default DiaryScreen;