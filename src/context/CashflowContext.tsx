import AsyncStorage from '@react-native-async-storage/async-storage';

import {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useState,
} from 'react';

import {
    getMonthKey,
    useMonth,
} from './MonthContext';

export type IncomeItem = {
    id: string;
    category: string;
    amount: number;
    date: Date;
};

export type ExpenseItem = {
    id: string;
    category: string;
    amount: number;
    date: Date;
};

type CashflowContextValue = {
    incomes: IncomeItem[];
    expenses: ExpenseItem[];

    addIncome: (item: Omit<IncomeItem, 'id'>) => void;
    updateIncome: (id: string, item: Omit<IncomeItem, 'id'>) => void;
    deleteIncome: (id: string) => void;

    addExpense: (item: Omit<ExpenseItem, 'id'>) => void;
    updateExpense: (id: string, item: Omit<ExpenseItem, 'id'>) => void;
    deleteExpense: (id: string) => void;

    renameIncomeCategoryInItems: (oldName: string, newName: string) => void;
    renameExpenseCategoryInItems: (oldName: string, newName: string) => void;

    getTotalExpensesByCategory: (category: string) => number;
    getTotalIncomesByCategory: (category: string) => number;

    monthlyIncomes: IncomeItem[];
    monthlyExpenses: ExpenseItem[];

    totalIncomeAmount: number;
    totalExpenseAmount: number;
    margin: number;
    savingsRate: number;
};

const CashflowContext = createContext<CashflowContextValue | null>(null);

const INCOMES_STORAGE_KEY = '@incomes';
const EXPENSES_STORAGE_KEY = '@expenses';

const createId = () => {
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
};

export function CashflowProvider({ children }: { children: ReactNode }) {
    const { selectedMonthKey } = useMonth();

    const [incomes, setIncomes] = useState<IncomeItem[]>([]);
    const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
    const [hasLoaded, setHasLoaded] = useState(false);

    useEffect(() => {
        const loadCashflowItems = async () => {
            try {
                const storedIncomes = await AsyncStorage.getItem(
                    INCOMES_STORAGE_KEY
                );

                const storedExpenses = await AsyncStorage.getItem(
                    EXPENSES_STORAGE_KEY
                );

                if (storedIncomes) {
                    const parsedIncomes = JSON.parse(storedIncomes).map(
                        (income: IncomeItem) => {
                            return {
                                ...income,
                                date: new Date(income.date),
                            };
                        }
                    );

                    setIncomes(parsedIncomes);
                }

                if (storedExpenses) {
                    const parsedExpenses = JSON.parse(storedExpenses).map(
                        (expense: ExpenseItem) => {
                            return {
                                ...expense,
                                date: new Date(expense.date),
                            };
                        }
                    );

                    setExpenses(parsedExpenses);
                }
            } catch (error) {
                console.log('Error loading cashflow items:', error);
            } finally {
                setHasLoaded(true);
            }
        };

        loadCashflowItems();
    }, []);

    useEffect(() => {
        const saveCashflowItems = async () => {
            try {
                await AsyncStorage.setItem(
                    INCOMES_STORAGE_KEY,
                    JSON.stringify(incomes)
                );

                await AsyncStorage.setItem(
                    EXPENSES_STORAGE_KEY,
                    JSON.stringify(expenses)
                );
            } catch (error) {
                console.log('Error saving cashflow items:', error);
            }
        };

        if (hasLoaded) {
            saveCashflowItems();
        }
    }, [incomes, expenses, hasLoaded]);

    const addIncome = (item: Omit<IncomeItem, 'id'>) => {
        setIncomes((prev) => [
            ...prev,
            {
                id: createId(),
                ...item,
            },
        ]);
    };

    const updateIncome = (
        id: string,
        item: Omit<IncomeItem, 'id'>
    ) => {
        setIncomes((prev) =>
            prev.map((income) =>
                income.id === id
                    ? {
                        id,
                        ...item,
                    }
                    : income
            )
        );
    };

    const deleteIncome = (id: string) => {
        setIncomes((prev) =>
            prev.filter((income) => income.id !== id)
        );
    };

    const addExpense = (item: Omit<ExpenseItem, 'id'>) => {
        setExpenses((prev) => [
            ...prev,
            {
                id: createId(),
                ...item,
            },
        ]);
    };

    const updateExpense = (
        id: string,
        item: Omit<ExpenseItem, 'id'>
    ) => {
        setExpenses((prev) =>
            prev.map((expense) =>
                expense.id === id
                    ? {
                        id,
                        ...item,
                    }
                    : expense
            )
        );
    };

    const deleteExpense = (id: string) => {
        setExpenses((prev) =>
            prev.filter((expense) => expense.id !== id)
        );
    };

    const renameIncomeCategoryInItems = (
        oldName: string,
        newName: string
    ) => {
        setIncomes((prev) =>
            prev.map((item) =>
                item.category === oldName
                    ? {
                        ...item,
                        category: newName,
                    }
                    : item
            )
        );
    };

    const renameExpenseCategoryInItems = (
        oldName: string,
        newName: string
    ) => {
        setExpenses((prev) =>
            prev.map((item) =>
                item.category === oldName
                    ? {
                        ...item,
                        category: newName,
                    }
                    : item
            )
        );
    };

    const monthlyIncomes = incomes.filter((income) => {
        return getMonthKey(income.date) === selectedMonthKey;
    });

    const monthlyExpenses = expenses.filter((expense) => {
        return getMonthKey(expense.date) === selectedMonthKey;
    });

    const getTotalExpensesByCategory = (category: string) => {
        return monthlyExpenses
            .filter((expense) => {
                return expense.category === category;
            })
            .reduce((sum, expense) => {
                return sum + expense.amount;
            }, 0);
    };

    const getTotalIncomesByCategory = (category: string) => {
        return monthlyIncomes
            .filter((income) => {
                return income.category === category;
            })
            .reduce((sum, income) => {
                return sum + income.amount;
            }, 0);
    };

    const totalIncomeAmount = monthlyIncomes.reduce((sum, income) => {
        return sum + income.amount;
    }, 0);

    const totalExpenseAmount = monthlyExpenses.reduce((sum, expense) => {
        return sum + expense.amount;
    }, 0);

    const margin = totalIncomeAmount - totalExpenseAmount;

    const savingsRate =
        totalIncomeAmount > 0
            ? (margin / totalIncomeAmount) * 100
            : 0;

    return (
        <CashflowContext.Provider
            value={{
                incomes,
                expenses,

                totalIncomeAmount,
                totalExpenseAmount,
                margin,
                savingsRate,

                addIncome,
                updateIncome,
                deleteIncome,

                addExpense,
                updateExpense,
                deleteExpense,

                renameIncomeCategoryInItems,
                renameExpenseCategoryInItems,

                getTotalExpensesByCategory,
                getTotalIncomesByCategory,

                monthlyIncomes,
                monthlyExpenses,
            }}
        >
            {children}
        </CashflowContext.Provider>
    );
}

export function useCashflow() {
    const context = useContext(CashflowContext);

    if (!context) {
        throw new Error(
            'useCashflow must be used inside CashflowProvider'
        );
    }

    return context;
}