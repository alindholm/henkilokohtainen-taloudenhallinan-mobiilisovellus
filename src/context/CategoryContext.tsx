import AsyncStorage from '@react-native-async-storage/async-storage';

import {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useState,
} from 'react';

import {
    expenseCategories as defaultExpenseCategories,
    ExpenseType,
} from '../../constants/expenseCategories';

import {
    incomeCategories as defaultIncomeCategories,
} from '../../constants/incomeCategories';

type ExpenseCategories = Record<ExpenseType, string[]>;

type CategoryContextValue = {
    expenseCategories: ExpenseCategories;
    incomeCategories: string[];

    addExpenseCategory: (expenseType: ExpenseType, category: string) => void;
    renameExpenseCategory: (
        expenseType: ExpenseType,
        oldName: string,
        newName: string
    ) => void;
    deleteExpenseCategory: (expenseType: ExpenseType, category: string) => void;

    addIncomeCategory: (category: string) => void;
    renameIncomeCategory: (oldName: string, newName: string) => void;
    deleteIncomeCategory: (category: string) => void;
};

const CategoryContext = createContext<CategoryContextValue | null>(null);

const EXPENSE_CATEGORIES_STORAGE_KEY = '@expenseCategories';
const INCOME_CATEGORIES_STORAGE_KEY = '@incomeCategories';

export function CategoryProvider({ children }: { children: ReactNode }) {
    const [expenseCategories, setExpenseCategories] =
        useState<ExpenseCategories>(defaultExpenseCategories);

    const [incomeCategories, setIncomeCategories] =
        useState<string[]>([...defaultIncomeCategories]);

    const [hasLoaded, setHasLoaded] = useState(false);

    useEffect(() => {
        const loadCategories = async () => {
            try {
                const storedExpenseCategories = await AsyncStorage.getItem(
                    EXPENSE_CATEGORIES_STORAGE_KEY
                );

                const storedIncomeCategories = await AsyncStorage.getItem(
                    INCOME_CATEGORIES_STORAGE_KEY
                );

                if (storedExpenseCategories) {
                    const parsedExpenseCategories = JSON.parse(
                        storedExpenseCategories
                    );

                    setExpenseCategories({
                        ...defaultExpenseCategories,
                        ...parsedExpenseCategories,
                    });
                }

                if (storedIncomeCategories) {
                    setIncomeCategories(JSON.parse(storedIncomeCategories));
                }
            } catch (error) {
                console.log('Error loading categories:', error);
            } finally {
                setHasLoaded(true);
            }
        };

        loadCategories();
    }, []);

    useEffect(() => {
        const saveCategories = async () => {
            try {
                await AsyncStorage.setItem(
                    EXPENSE_CATEGORIES_STORAGE_KEY,
                    JSON.stringify(expenseCategories)
                );

                await AsyncStorage.setItem(
                    INCOME_CATEGORIES_STORAGE_KEY,
                    JSON.stringify(incomeCategories)
                );
            } catch (error) {
                console.log('Error saving categories:', error);
            }
        };

        if (hasLoaded) {
            saveCategories();
        }
    }, [expenseCategories, incomeCategories, hasLoaded]);

    const addExpenseCategory = (
        expenseType: ExpenseType,
        category: string
    ) => {
        setExpenseCategories((prev) => ({
            ...prev,
            [expenseType]: [...prev[expenseType], category],
        }));
    };

    const renameExpenseCategory = (
        expenseType: ExpenseType,
        oldName: string,
        newName: string
    ) => {
        setExpenseCategories((prev) => ({
            ...prev,
            [expenseType]: prev[expenseType].map((category) =>
                category === oldName ? newName : category
            ),
        }));
    };

    const deleteExpenseCategory = (
        expenseType: ExpenseType,
        category: string
    ) => {
        setExpenseCategories((prev) => ({
            ...prev,
            [expenseType]: prev[expenseType].filter(
                (item) => item !== category
            ),
        }));
    };

    const addIncomeCategory = (category: string) => {
        setIncomeCategories((prev) => [...prev, category]);
    };

    const renameIncomeCategory = (oldName: string, newName: string) => {
        setIncomeCategories((prev) =>
            prev.map((category) =>
                category === oldName ? newName : category
            )
        );
    };

    const deleteIncomeCategory = (category: string) => {
        setIncomeCategories((prev) =>
            prev.filter((item) => item !== category)
        );
    };

    return (
        <CategoryContext.Provider
            value={{
                expenseCategories,
                incomeCategories,

                addExpenseCategory,
                renameExpenseCategory,
                deleteExpenseCategory,

                addIncomeCategory,
                renameIncomeCategory,
                deleteIncomeCategory,
            }}
        >
            {children}
        </CategoryContext.Provider>
    );
}

export function useCategories() {
    const context = useContext(CategoryContext);

    if (!context) {
        throw new Error(
            'useCategories must be used inside CategoryProvider'
        );
    }

    return context;
}