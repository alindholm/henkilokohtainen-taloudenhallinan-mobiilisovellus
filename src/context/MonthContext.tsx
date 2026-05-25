import {
    createContext,
    ReactNode,
    useContext,
    useState,
} from 'react';

type MonthContextValue = {
    selectedMonth: Date;
    selectedMonthKey: string;
    selectedMonthLabel: string;

    goToPreviousMonth: () => void;
    goToNextMonth: () => void;
    goToCurrentMonth: () => void;
};

const MonthContext = createContext<MonthContextValue | null>(null);

export const getMonthKey = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');

    return `${month}-${year}`;
};

const getStartOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1);
};

const getMonthLabel = (date: Date) => {
    return date.toLocaleDateString('fi-FI', {
        month: 'long',
        year: 'numeric',
    });
};

export function MonthProvider({ children }: { children: ReactNode }) {
    const [selectedMonth, setSelectedMonth] = useState<Date>(
        getStartOfMonth(new Date())
    );

    const selectedMonthKey = getMonthKey(selectedMonth);
    const selectedMonthLabel = getMonthLabel(selectedMonth);

    const goToPreviousMonth = () => {
        setSelectedMonth((prev) =>
            new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
        );
    };

    const goToNextMonth = () => {
        setSelectedMonth((prev) =>
            new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
        );
    };

    const goToCurrentMonth = () => {
        setSelectedMonth(getStartOfMonth(new Date()));
    };

    return (
        <MonthContext.Provider
            value={{
                selectedMonth,
                selectedMonthKey,
                selectedMonthLabel,

                goToPreviousMonth,
                goToNextMonth,
                goToCurrentMonth,
            }}
        >
            {children}
        </MonthContext.Provider>
    );
}

export function useMonth() {
    const context = useContext(MonthContext);

    if (!context) {
        throw new Error('useMonth must be used inside MonthProvider');
    }

    return context;
}