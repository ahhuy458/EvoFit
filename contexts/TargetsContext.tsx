import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { NutrientTarget } from '../types';

interface TargetsContextType {
  targets: NutrientTarget[];
  setTargets: (targets: NutrientTarget[]) => void;
}

const defaultTargets: NutrientTarget[] = [
    { name: 'Energy', current: 0, target: 2200, unit: 'kcal'},
    { name: 'Protein', current: 0, target: 130, unit: 'g'},
    { name: 'Net Carbs', current: 0, target: 230, unit: 'g'},
    { name: 'Fat', current: 0, target: 75, unit: 'g'},
];

const TargetsContext = createContext<TargetsContextType | undefined>(undefined);

export const TargetsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [targets, setTargetsState] = useState<NutrientTarget[]>(() => {
    try {
        const savedTargets = typeof window !== 'undefined' ? localStorage.getItem('nutrient-targets') : null;
        return savedTargets ? JSON.parse(savedTargets) : defaultTargets;
    } catch (error) {
        console.error("Failed to parse targets from localStorage", error);
        return defaultTargets;
    }
  });

  useEffect(() => {
    try {
        localStorage.setItem('nutrient-targets', JSON.stringify(targets));
    } catch (error) {
        console.error("Failed to save targets to localStorage", error);
    }
  }, [targets]);

  const setTargets = (newTargets: NutrientTarget[]) => {
    setTargetsState(newTargets);
  };

  return (
    <TargetsContext.Provider value={{ targets, setTargets }}>
      {children}
    </TargetsContext.Provider>
  );
};

export const useTargets = () => {
  const context = useContext(TargetsContext);
  if (context === undefined) {
    throw new Error('useTargets must be used within a TargetsProvider');
  }
  return context;
};
