import React, { createContext, useState, useEffect, useContext, ReactNode, useCallback } from 'react';

// Define translations structure
type Translations = { [key: string]: string | any };

export type Language = 'en' | 'es' | 'pt';
export const languages: { name: Language; label: string }[] = [
    { name: 'en', label: 'English' },
    { name: 'es', label: 'Español' },
    { name: 'pt', label: 'Português' },
];

const translations: { [key in Language]: Translations } = {
    en: {
        // General
        discover: 'Discover',
        diary: 'Diary',
        foods: 'Foods',
        more: 'More',
        settings: 'Settings',
        help: 'Help',
        language: 'Language',
        search: 'Search',
        manual: 'Manual',
        date: 'Date',
        cancel: 'Cancel',
        prevDay: 'Previous Day',
        nextDay: 'Next Day',
        
        // Login Screen
        welcome: "Welcome!",
        loginPrompt: "Track your nutrition and fitness.",
        signInWithGoogle: "Sign In with Google",
        signInWithFacebook: "Sign In with Facebook",
        signInWithPhone: "Sign In with Phone",
        termsIntro: "By continuing, you agree to our",
        termsOfService: "Terms of Service",
        and: "and",
        privacyPolicy: "Privacy Policy",
        logout: "Logout",

        // Diary Screen
        today: 'Today',
        yesterday: 'Yesterday',
        consumed: 'Consumed',
        burned: 'Burned',
        goal: 'Goal',
        water: 'Water',
        addWater: 'Add one glass of water',
        removeWater: 'Remove one glass of water',
        breakfast: 'Breakfast',
        lunch: 'Lunch',
        dinner: 'Dinner',
        snacks: 'Snacks',
        exercise: 'Exercise',
        weight: 'Weight',
        kcalBurned: 'kcal Burned',
        noItemsLogged: 'No items logged',
        lastWeight: (weight: number, date: string) => `Last: ${weight} kg on ${date}`,
        noWeightEntries: "No entries yet",
        
        // More Screen
        profileAndSettings: "Profile & Settings",
        targets: 'Targets',
        goPremium: 'Go Premium',
        themeColor: 'Theme Color',

        // Profile & Settings Screen
        professionalSettings: 'Professional Settings',
        professionalSettingsDesc: 'For dietitians, trainers, and researchers.',
        clientManagement: 'Client Management',
        customBranding: 'Custom Branding',
        manageApiAccess: 'Manage API Access',

        // Modals
        addFood: 'Add Food',
        scan: 'Scan',
        searchForFood: 'Search for a food...',
        scanBarcode: 'Scan Barcode',
        scanBarcodePrompt: 'Place barcode inside the frame',
        scanBarcodeDescription: 'Scan a product\'s barcode to find its nutritional information.',
        analyzing: 'Analyzing...',
        addFoodError: 'Could not fetch nutritional information. Please try a different search or check the barcode.',
        barcodeNotSupported: 'Barcode scanner is not supported on this browser.',
        cameraError: 'Could not access the camera. Please check permissions.',
        addToDiary: 'ADD TO DIARY',
        amount: 'Amount',
        servingSize: 'Serving Size',
        group: 'Group',
        energySummary: 'Energy Summary',
        macronutrientTargets: 'Macronutrient Targets',
        nutrientDetails: 'Nutrient Details',
        noNutrientDetails: 'No detailed nutrient information available.',
        setDailyGoals: 'Set Daily Goals',
        energy: 'Energy',
        protein: 'Protein',
        'net carbs': 'Net Carbs',
        netcarbs: 'Net Carbs',
        fat: 'Fat',
        saveGoals: 'Save Goals',
        addExercise: 'Add Exercise',
        searchForExercise: 'Search for an exercise...',
        searching: 'Searching...',
        durationMinutes: 'Duration (min)',
        caloriesBurned: 'Calories Burned',
        exerciseName: 'Exercise Name',
        logWeight: 'Log Weight',
        weightKg: 'Weight (kg)',
        saveEntry: 'Save Entry',
        
        // Discover Screen & Recipe Generation
        discoverTitle: 'Discover Your Health',
        discoverText: 'Explore articles, recipes, and professional advice to help you on your wellness journey. This section is coming soon!',
        generateRecipe: 'Generate Recipe',
        recipeGenerator: 'Recipe Generator',
        recipePrompt: 'Enter ingredients or a dish name...',
        generating: 'Generating your recipe...',
        recipeGenerationError: 'Sorry, I couldn\'t generate a recipe. Please try a different prompt.',
        ingredients: 'Ingredients',
        instructions: 'Instructions',
        prepTime: 'Prep Time',
        cookTime: 'Cook Time',
        servings: 'Servings',
        nutrition: 'Nutrition Facts (estimated)',
        calories: 'Calories',

        // Foods Screen
        foodDatabase: 'Food Database',
        foodSearchText: 'Search our extensive database of foods.',
        foodSearchHint: "Use the '+' button in the navigation bar to add foods to your diary.",
    },
    es: {
        // General
        discover: 'Descubrir',
        diary: 'Diario',
        foods: 'Alimentos',
        more: 'Más',
        settings: 'Configuración',
        help: 'Ayuda',
        language: 'Idioma',
        search: 'Buscar',
        manual: 'Manual',
        date: 'Fecha',
        cancel: 'Cancelar',
        prevDay: 'Día Anterior',
        nextDay: 'Día Siguiente',
        
        // Login Screen
        welcome: "¡Bienvenido!",
        loginPrompt: "Registra tu nutrición y actividad.",
        signInWithGoogle: "Iniciar Sesión con Google",
        signInWithFacebook: "Iniciar Sesión con Facebook",
        signInWithPhone: "Iniciar Sesión con Teléfono",
        termsIntro: "Al continuar, aceptas nuestros",
        termsOfService: "Términos de Servicio",
        and: "y",
        privacyPolicy: "Política de Privacidad",
        logout: "Cerrar Sesión",
        
        // Diary Screen
        today: 'Hoy',
        yesterday: 'Ayer',
        consumed: 'Consumido',
        burned: 'Quemado',
        goal: 'Meta',
        water: 'Agua',
        addWater: 'Añadir un vaso de agua',
        removeWater: 'Quitar un vaso de agua',
        breakfast: 'Desayuno',
        lunch: 'Almuerzo',
        dinner: 'Cena',
        snacks: 'Snacks',
        exercise: 'Ejercicio',
        weight: 'Peso',
        kcalBurned: 'kcal quemadas',
        noItemsLogged: 'No hay registros',
        lastWeight: (weight: number, date: string) => `Último: ${weight} kg el ${date}`,
        noWeightEntries: "Aún no hay entradas",
        
        // More Screen
        profileAndSettings: "Perfil y Configuración",
        targets: 'Objetivos',
        goPremium: 'Hazte Premium',
        themeColor: 'Color del Tema',

        // Profile & Settings Screen
        professionalSettings: 'Ajustes Profesionales',
        professionalSettingsDesc: 'Para dietistas, entrenadores e investigadores.',
        clientManagement: 'Gestión de Clientes',
        customBranding: 'Marca Personalizada',
        manageApiAccess: 'Gestionar Acceso API',

        // Modals
        addFood: 'Añadir Alimento',
        scan: 'Escanear',
        searchForFood: 'Buscar un alimento...',
        scanBarcode: 'Escanear Código de Barras',
        scanBarcodePrompt: 'Coloca el código de barras en el marco',
        scanBarcodeDescription: 'Escanea el código de barras de un producto para encontrar su información nutricional.',
        analyzing: 'Analizando...',
        addFoodError: 'No se pudo obtener la información nutricional. Inténtalo de nuevo.',
        barcodeNotSupported: 'El escáner de código de barras no es compatible con este navegador.',
        cameraError: 'No se pudo acceder a la cámara. Revisa los permisos.',
        addToDiary: 'AÑADIR AL DIARIO',
        amount: 'Cantidad',
        servingSize: 'Tamaño de la Porción',
        group: 'Grupo',
        energySummary: 'Resumen de Energía',
        macronutrientTargets: 'Objetivos de Macronutrientes',
        nutrientDetails: 'Detalles de Nutrientes',
        noNutrientDetails: 'No hay información detallada de nutrientes disponible.',
        setDailyGoals: 'Establecer Metas Diarias',
        energy: 'Energía',
        protein: 'Proteína',
        'net carbs': 'Carb. Netos',
        netcarbs: 'Carb. Netos',
        fat: 'Grasa',
        saveGoals: 'Guardar Metas',
        addExercise: 'Añadir Ejercicio',
        searchForExercise: 'Buscar un ejercicio...',
        searching: 'Buscando...',
        durationMinutes: 'Duración (min)',
        caloriesBurned: 'Calorías Quemadas',
        exerciseName: 'Nombre del Ejercicio',
        logWeight: 'Registrar Peso',
        weightKg: 'Peso (kg)',
        saveEntry: 'Guardar Entrada',
        
        // Discover Screen & Recipe Generation
        discoverTitle: 'Descubre Tu Salud',
        discoverText: 'Explora artículos, recetas y consejos profesionales para ayudarte en tu viaje hacia el bienestar. ¡Esta sección llegará pronto!',
        generateRecipe: 'Generar Receta',
        recipeGenerator: 'Generador de Recetas',
        recipePrompt: 'Introduce ingredientes o un plato...',
        generating: 'Generando tu receta...',
        recipeGenerationError: 'Lo siento, no pude generar una receta. Por favor, intenta con otra idea.',
        ingredients: 'Ingredientes',
        instructions: 'Instrucciones',
        prepTime: 'Tiempo Prep.',
        cookTime: 'Tiempo Cocción',
        servings: 'Porciones',
        nutrition: 'Información Nutricional (estimada)',
        calories: 'Calorías',

        // Foods Screen
        foodDatabase: 'Base de Datos de Alimentos',
        foodSearchText: 'Busca en nuestra amplia base de datos de alimentos.',
        foodSearchHint: "Usa el botón '+' en la barra de navegación para añadir alimentos a tu diario.",
    },
    pt: {
        // General
        discover: 'Descobrir',
        diary: 'Diário',
        foods: 'Alimentos',
        more: 'Mais',
        settings: 'Configurações',
        help: 'Ajuda',
        language: 'Idioma',
        search: 'Pesquisar',
        manual: 'Manual',
        date: 'Data',
        cancel: 'Cancelar',
        prevDay: 'Dia Anterior',
        nextDay: 'Próximo Dia',
        
        // Login Screen
        welcome: "Bem-vindo!",
        loginPrompt: "Acompanhe sua nutrição e fitness.",
        signInWithGoogle: "Entrar com Google",
        signInWithFacebook: "Entrar com Facebook",
        signInWithPhone: "Entrar com Telefone",
        termsIntro: "Ao continuar, você concorda com nossos",
        termsOfService: "Termos de Serviço",
        and: "e",
        privacyPolicy: "Política de Privacidade",
        logout: "Sair",
        
        // Diary Screen
        today: 'Hoje',
        yesterday: 'Ontem',
        consumed: 'Consumido',
        burned: 'Queimado',
        goal: 'Meta',
        water: 'Água',
        addWater: 'Adicionar um copo de água',
        removeWater: 'Remover um copo de água',
        breakfast: 'Café da Manhã',
        lunch: 'Almoço',
        dinner: 'Jantar',
        snacks: 'Lanches',
        exercise: 'Exercício',
        weight: 'Peso',
        kcalBurned: 'kcal queimadas',
        noItemsLogged: 'Nenhum item registrado',
        lastWeight: (weight: number, date: string) => `Último: ${weight} kg em ${date}`,
        noWeightEntries: "Ainda não há entradas",
        
        // More Screen
        profileAndSettings: "Perfil e Configurações",
        targets: 'Metas',
        goPremium: 'Seja Premium',
        themeColor: 'Cor do Tema',
        
        // Profile & Settings Screen
        professionalSettings: 'Configurações Profissionais',
        professionalSettingsDesc: 'Para nutricionistas, treinadores e pesquisadores.',
        clientManagement: 'Gestão de Clientes',
        customBranding: 'Marca Personalizada',
        manageApiAccess: 'Gerir Acesso à API',
        
        // Modals
        addFood: 'Adicionar Alimento',
        scan: 'Escanear',
        searchForFood: 'Pesquisar por um alimento...',
        scanBarcode: 'Escanear Código de Barras',
        scanBarcodePrompt: 'Coloque o código de barras na moldura',
        scanBarcodeDescription: 'Escaneie o código de barras de um produto para encontrar suas informações nutricionais.',
        analyzing: 'Analisando...',
        addFoodError: 'Não foi possível obter a informação nutricional. Por favor, tente novamente.',
        barcodeNotSupported: 'O leitor de código de barras não é suportado neste navegador.',
        cameraError: 'Não foi possível acessar a câmera. Verifique as permissões.',
        addToDiary: 'ADICIONAR AO DIÁRIO',
        amount: 'Quantidade',
        servingSize: 'Tamanho da Porção',
        group: 'Grupo',
        energySummary: 'Resumo de Energia',
        macronutrientTargets: 'Metas de Macronutrientes',
        nutrientDetails: 'Detalhes dos Nutrientes',
        noNutrientDetails: 'Nenhuma informação detalhada de nutrientes disponível.',
        setDailyGoals: 'Definir Metas Diárias',
        energy: 'Energia',
        protein: 'Proteína',
        'net carbs': 'Carb. Líquidos',
        netcarbs: 'Carb. Líquidos',
        fat: 'Gordura',
        saveGoals: 'Salvar Metas',
        addExercise: 'Adicionar Exercício',
        searchForExercise: 'Procurar um exercício...',
        searching: 'Pesquisando...',
        durationMinutes: 'Duração (min)',
        caloriesBurned: 'Calorias Queimadas',
        exerciseName: 'Nome do Exercício',
        logWeight: 'Registar Peso',
        weightKg: 'Peso (kg)',
        saveEntry: 'Salvar Entrada',
        
        // Discover Screen & Recipe Generation
        discoverTitle: 'Descubra Sua Saúde',
        discoverText: 'Explore artigos, receitas e conselhos profissionais para o ajudar na sua jornada de bem-estar. Esta seção estará disponível em breve!',
        generateRecipe: 'Gerar Receita',
        recipeGenerator: 'Gerador de Receitas',
        recipePrompt: 'Digite ingredientes ou um prato...',
        generating: 'Gerando sua receita...',
        recipeGenerationError: 'Desculpe, não consegui gerar uma receita. Por favor, tente um texto diferente.',
        ingredients: 'Ingredientes',
        instructions: 'Instruções',
        prepTime: 'Tempo de Preparo',
        cookTime: 'Tempo de Cozimento',
        servings: 'Porções',
        nutrition: 'Fatos Nutricionais (estimados)',
        calories: 'Calorias',

        // Foods Screen
        foodDatabase: 'Base de Dados de Alimentos',
        foodSearchText: 'Pesquise em nossa extensa base de dados de alimentos.',
        foodSearchHint: "Use o botão '+' na barra de navegação para adicionar alimentos ao seu diário.",
    },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string, ...args: any[]) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const getNestedTranslation = (obj: Translations, key: string): any => {
    return key.split('.').reduce((o, i) => {
        if (o && typeof o === 'object' && i in o) {
            return o[i];
        }
        return undefined;
    }, obj);
};

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const savedLang = typeof window !== 'undefined' ? localStorage.getItem('app-language') as Language : null;
    const browserLang = navigator.language.split('-')[0] as Language;
    return savedLang || (['en', 'es', 'pt'].includes(browserLang) ? browserLang : 'en');
  });

  useEffect(() => {
    localStorage.setItem('app-language', language);
  }, [language]);

  const setLanguage = (newLanguage: Language) => {
    setLanguageState(newLanguage);
  };

  const t = useCallback((key: string, ...args: any[]): string => {
    const currentLangTranslations = translations[language];
    const defaultLangTranslations = translations['en'];
    
    let translation = getNestedTranslation(currentLangTranslations, key);
    if (translation === undefined) {
        translation = getNestedTranslation(defaultLangTranslations, key);
    }

    if (translation === undefined) {
        console.warn(`Translation key "${key}" not found.`);
        return key;
    }

    if (typeof translation === 'function') {
        return translation(...args);
    }
    
    return translation;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};