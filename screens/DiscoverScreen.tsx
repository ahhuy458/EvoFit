import React, { useState, useCallback } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { useLanguage } from '../contexts/LanguageContext';
import { Recipe } from '../types';
import Card from '../components/ui/Card';
import Icon from '../components/Icon';

const recipeSchema = {
    type: Type.OBJECT,
    properties: {
        title: { type: Type.STRING },
        description: { type: Type.STRING },
        prepTime: { type: Type.STRING },
        cookTime: { type: Type.STRING },
        servings: { type: Type.STRING },
        ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
        instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
        nutrition: {
            type: Type.OBJECT,
            properties: {
                calories: { type: Type.STRING },
                protein: { type: Type.STRING },
                carbs: { type: Type.STRING },
                fat: { type: Type.STRING },
            },
        },
    },
    required: ["title", "description", "prepTime", "cookTime", "servings", "ingredients", "instructions", "nutrition"]
};

const RecipeDisplay: React.FC<{ recipe: Recipe }> = ({ recipe }) => {
    const { t } = useLanguage();

    const InfoChip: React.FC<{ label: string, value: string }> = ({ label, value }) => (
        <div className="text-center bg-gray-100 dark:bg-brand-dark rounded-lg p-3">
            <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
            <p className="font-semibold text-gray-900 dark:text-white">{value}</p>
        </div>
    );

    return (
        <div className="space-y-4 animate-fadeInAnimation">
            <Card>
                <h2 className="text-2xl font-bold text-brand-primary mb-2">{recipe.title}</h2>
                <p className="text-gray-600 dark:text-gray-300">{recipe.description}</p>
            </Card>
            
            <Card>
                <div className="grid grid-cols-3 gap-3">
                    <InfoChip label={t('prepTime')} value={recipe.prepTime} />
                    <InfoChip label={t('cookTime')} value={recipe.cookTime} />
                    <InfoChip label={t('servings')} value={recipe.servings} />
                </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                    <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">{t('ingredients')}</h3>
                    <ul className="space-y-2 list-disc list-inside text-gray-600 dark:text-gray-300">
                        {recipe.ingredients.map((item, index) => <li key={index}>{item}</li>)}
                    </ul>
                </Card>
                <Card>
                    <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">{t('nutrition')}</h3>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-300">{t('calories')}</span><span className="font-medium text-gray-900 dark:text-white">{recipe.nutrition.calories}</span></div>
                        <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-300">{t('protein')}</span><span className="font-medium text-gray-900 dark:text-white">{recipe.nutrition.protein}</span></div>
                        <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-300">{t('netcarbs')}</span><span className="font-medium text-gray-900 dark:text-white">{recipe.nutrition.carbs}</span></div>
                        <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-300">{t('fat')}</span><span className="font-medium text-gray-900 dark:text-white">{recipe.nutrition.fat}</span></div>
                    </div>
                </Card>
            </div>

            <Card>
                <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">{t('instructions')}</h3>
                <ol className="space-y-3 text-gray-600 dark:text-gray-300">
                    {recipe.instructions.map((step, index) => (
                        <li key={index} className="flex">
                            <span className="text-brand-primary font-bold mr-3">{index + 1}.</span>
                            <span>{step}</span>
                        </li>
                    ))}
                </ol>
            </Card>
        </div>
    );
};

const DiscoverScreen: React.FC = () => {
    const { t, language } = useLanguage();
    const [prompt, setPrompt] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [recipe, setRecipe] = useState<Recipe | null>(null);
    
    const handleGenerateRecipe = useCallback(async () => {
        if (!prompt) return;
        setLoading(true);
        setError(null);
        setRecipe(null);

        try {
            const languageMap = {
                en: 'English',
                es: 'Spanish',
                pt: 'Portuguese'
            };
            const languageName = languageMap[language] || 'English';

            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const fullPrompt = `Generate a healthy and delicious recipe based on the following input: "${prompt}". Please provide the entire response in ${languageName}. Provide a title, a brief description, prep time, cook time, servings, a list of ingredients, step-by-step instructions, and an estimated nutritional breakdown (calories, protein, carbs, fat).`;
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: fullPrompt,
                config: { responseMimeType: "application/json", responseSchema: recipeSchema },
            });
            setRecipe(JSON.parse(response.text.trim()) as Recipe);
        } catch (e) {
            console.error(e);
            setError(t('recipeGenerationError'));
        } finally {
            setLoading(false);
        }
    }, [prompt, t, language]);

    return (
        <div className="p-4 space-y-4">
            <header className="py-4">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{t('recipeGenerator')}</h1>
            </header>
            
            <Card>
                <div className="flex flex-col sm:flex-row gap-2">
                    <input
                        type="text"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleGenerateRecipe()}
                        placeholder={t('recipePrompt')}
                        className="flex-grow w-full bg-gray-100 dark:bg-brand-dark border border-gray-300 dark:border-gray-700 rounded-xl py-3 px-4 text-gray-900 dark:text-white placeholder-gray-500 focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
                        disabled={loading}
                    />
                    <button
                        onClick={handleGenerateRecipe}
                        disabled={loading || !prompt}
                        className="w-full sm:w-auto bg-brand-primary text-white font-bold py-3 px-6 rounded-xl hover:opacity-90 transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <Icon name="spinner" className="h-5 w-5 animate-spin" />
                        ) : (
                            <>
                                <Icon name="flask" className="h-5 w-5 mr-2" />
                                <span>{t('generateRecipe')}</span>
                            </>
                        )}
                    </button>
                </div>
            </Card>

            {loading && (
                <Card className="flex flex-col items-center justify-center p-8 space-y-3">
                    <Icon name="spinner" className="h-10 w-10 text-brand-primary animate-spin" />
                    <p className="text-gray-600 dark:text-gray-300">{t('generating')}</p>
                </Card>
            )}

            {error && (
                <Card className="text-center p-6 bg-red-500/10 dark:bg-red-900/20 border border-red-500/20 dark:border-red-500/30">
                    <p className="text-red-600 dark:text-red-400">{error}</p>
                </Card>
            )}

            {recipe && <RecipeDisplay recipe={recipe} />}

        </div>
    );
};

export default DiscoverScreen;