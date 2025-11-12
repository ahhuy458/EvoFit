

export interface User {
    id: string;
    name: string;
    email?: string;
}

export interface Nutrient {
  name: string;
  amount: number;
  unit: string;
  percentOfDailyNeeds: number;
}

export interface Food {
  foodName: string;
  servingSize: string;
  servingWeight: number;
  calories: number;
  macros: {
    protein: { amount: number; unit: string; };
    fat: { amount: number; unit: string; };
    netCarbs: { amount: number; unit: string; };
  };
  nutrients: Nutrient[];
}

export enum MealType {
  Breakfast = "Breakfast",
  Lunch = "Lunch",
  Dinner = "Dinner",
  Snacks = "Snacks",
  Exercise = "Exercise",
  Weight = "Weight",
}

export interface DiaryEntry {
  id: string;
  food: Food;
  servings: number;
  mealType: MealType;
}

export interface NutrientTarget {
    name: string;
    target: number;
    current: number;
    unit: string;
}

export interface WeightEntry {
    id: string;
    date: string; // YYYY-MM-DD
    weight: number;
}

export interface LoggedExercise {
    id: string;
    name: string;
    duration: number; // minutes
    caloriesBurned: number;
}

export interface Recipe {
  title: string;
  description: string;
  prepTime: string;
  cookTime: string;
  servings: string;
  ingredients: string[];
  instructions: string[];
  nutrition: {
    calories: string;
    protein: string;
    carbs: string;
    fat: string;
  };
}