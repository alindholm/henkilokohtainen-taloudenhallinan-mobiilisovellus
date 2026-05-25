import AsyncStorage from '@react-native-async-storage/async-storage';

import {
    ExpenseType,
} from '@/constants/expenseCategories';
import {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useState,
} from 'react';
import { Alert } from 'react-native';

import { useMonth } from './MonthContext';

export type BudgetItem = {
    id: string;
    category: string;
    amount: number;
    expenseType: ExpenseType;
    monthKey: string;
};

type BudgetContextValue = {
    budgetItems: BudgetItem[];
    monthlyBudgetItems: BudgetItem[];

    addBudgetItem: (item: Omit<BudgetItem, 'id' | 'monthKey'>) => void;
    updateBudgetItem: (
        id: string,
        item: Omit<BudgetItem, 'id' | 'monthKey'>
    ) => void;
    deleteBudgetItem: (id: string) => void;

    renameBudgetCategoryInItems: (
        oldName: string,
        newName: string
    ) => void;
    copyPreviousMonthBudget: (mode: BudgetCopyMode) => void;
};

type BudgetCopyMode = 'all' | 'Pakollinen' | 'Ei pakollinen';

const BUDGET_STORAGE_KEY = '@budgetItems';

const BudgetContext = createContext<BudgetContextValue | null>(null);

const createId = () => {
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
};

export function BudgetProvider({ children }: { children: ReactNode }) {
    const { selectedMonthKey } = useMonth();

    const [budgetItems, setBudgetItems] = useState<BudgetItem[]>([]);
    const [hasLoaded, setHasLoaded] = useState(false);

    useEffect(() => {
        const loadBudgetItems = async () => {
            try {
                const storedBudgetItems = await AsyncStorage.getItem(
                    BUDGET_STORAGE_KEY
                );

                if (storedBudgetItems) {
                    setBudgetItems(JSON.parse(storedBudgetItems));
                }
            } catch (error) {
                console.log('Error loading budget items:', error);
            } finally {
                setHasLoaded(true);
            }
        };

        loadBudgetItems();
    }, []);

    useEffect(() => {
        const saveBudgetItems = async () => {
            try {
                await AsyncStorage.setItem(
                    BUDGET_STORAGE_KEY,
                    JSON.stringify(budgetItems)
                );
            } catch (error) {
                console.log('Error saving budget items:', error);
            }
        };

        if (hasLoaded) {
            saveBudgetItems();
        }
    }, [budgetItems, hasLoaded]);

    const monthlyBudgetItems = budgetItems.filter((item) => {
        return item.monthKey === selectedMonthKey;
    });

    const addBudgetItem = (
        item: Omit<BudgetItem, 'id' | 'monthKey'>
    ) => {
        setBudgetItems((prevItems) => [
            ...prevItems,
            {
                id: createId(),
                monthKey: selectedMonthKey,
                ...item,
            },
        ]);
    };

    const updateBudgetItem = (
        id: string,
        item: Omit<BudgetItem, 'id' | 'monthKey'>
    ) => {
        setBudgetItems((prevItems) =>
            prevItems.map((budgetItem) =>
                budgetItem.id === id
                    ? {
                        ...budgetItem,
                        ...item,
                    }
                    : budgetItem
            )
        );
    };

    const deleteBudgetItem = (id: string) => {
        setBudgetItems((prevItems) =>
            prevItems.filter((item) => item.id !== id)
        );
    };

    const renameBudgetCategoryInItems = (
        oldName: string,
        newName: string
    ) => {
        setBudgetItems((prevItems) =>
            prevItems.map((item) =>
                item.category === oldName
                    ? {
                        ...item,
                        category: newName,
                    }
                    : item
            )
        );
    };

    const getPreviousMonthKey = (monthKey: string) => {
        const [month, year] = monthKey.split('-').map(Number);

        const date = new Date(year, month - 2, 1);

        const previousMonth = String(date.getMonth() + 1).padStart(2, '0');
        const previousYear = date.getFullYear();

        return `${previousMonth}-${previousYear}`;
    };

    const copyPreviousMonthBudget = (mode: BudgetCopyMode) => {
        const previousMonthKey = getPreviousMonthKey(selectedMonthKey);

        const previousMonthItems = budgetItems.filter((item) => {
            const isFromPreviousMonth = item.monthKey === previousMonthKey;

            const matchesMode =
                mode === 'all' || item.expenseType === mode;

            return isFromPreviousMonth && matchesMode;
        });

        const currentMonthItems = budgetItems.filter((item) => {
            return item.monthKey === selectedMonthKey;
        });

        const itemsToCopy = previousMonthItems.filter((previousItem) => {
            const alreadyExists = currentMonthItems.some((currentItem) => {
                return (
                    currentItem.category === previousItem.category &&
                    currentItem.expenseType === previousItem.expenseType
                );
            });

            return !alreadyExists;
        });

        if (previousMonthItems.length === 0) {
            Alert.alert(
                'Ei kopioitavaa',
                'Viime kuulta ei löytynyt budjettirivejä.'
            );
            return;
        }

        if (itemsToCopy.length === 0) {
            Alert.alert(
                'Ei lisättävää',
                'Kaikki viime kuun budjettirivit löytyvät jo tältä kuulta.'
            );
            return;
        }

        const copiedItems = itemsToCopy.map((item) => {
            return {
                ...item,
                id: createId(),
                monthKey: selectedMonthKey,
            };
        });

        setBudgetItems((prevItems) => [...prevItems, ...copiedItems]);

        Alert.alert(
            'Budjetti kopioitu',
            `${copiedItems.length} budjettiriviä kopioitiin viime kuulta.`
        );
    };

    return (
        <BudgetContext.Provider
            value={{
                budgetItems,
                monthlyBudgetItems,

                addBudgetItem,
                updateBudgetItem,
                deleteBudgetItem,

                renameBudgetCategoryInItems,
                copyPreviousMonthBudget,
            }}
        >
            {children}
        </BudgetContext.Provider>
    );
}

export function useBudget() {
    const context = useContext(BudgetContext);

    if (!context) {
        throw new Error('useBudget must be used inside BudgetProvider');
    }

    return context;
}