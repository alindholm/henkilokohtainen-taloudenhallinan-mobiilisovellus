import AsyncStorage from '@react-native-async-storage/async-storage';

import {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useState,
} from 'react';
import { Alert } from 'react-native';
import { useMonth } from './MonthContext';

export type TargetType =
    | 'income'
    | 'expense'
    | 'margin'
    | 'savingsRate';

export type TargetPeriod = 'Kuukausi';

export type TargetItem = {
    id: string;
    type: TargetType;
    targetValue: number;
    period: TargetPeriod;
    monthKey: string;
};

type TargetInput = Omit<TargetItem, 'id' | 'monthKey'>;

type TargetsContextValue = {
    targets: TargetItem[];

    addTarget: (item: TargetInput) => void;
    updateTarget: (id: string, item: TargetInput) => void;
    deleteTarget: (id: string) => void;
    copyPreviousMonthTargets: () => void;
};

const TargetsContext = createContext<TargetsContextValue | null>(null);

const TARGETS_STORAGE_KEY = '@targets';

const createId = () => {
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
};

export function TargetsProvider({ children }: { children: ReactNode }) {
    const { selectedMonthKey } = useMonth();

    const [targets, setTargets] = useState<TargetItem[]>([]);
    const [hasLoaded, setHasLoaded] = useState(false);

    useEffect(() => {
        const loadTargets = async () => {
            try {
                const storedTargets = await AsyncStorage.getItem(
                    TARGETS_STORAGE_KEY
                );

                if (storedTargets) {
                    setTargets(JSON.parse(storedTargets));
                }
            } catch (error) {
                console.log('Error loading targets:', error);
            } finally {
                setHasLoaded(true);
            }
        };

        loadTargets();
    }, []);

    useEffect(() => {
        const saveTargets = async () => {
            try {
                await AsyncStorage.setItem(
                    TARGETS_STORAGE_KEY,
                    JSON.stringify(targets)
                );
            } catch (error) {
                console.log('Error saving targets:', error);
            }
        };

        if (hasLoaded) {
            saveTargets();
        }
    }, [targets, hasLoaded]);

    const monthlyTargets = targets.filter((target) => {
        return target.monthKey === selectedMonthKey;
    });

    const addTarget = (item: TargetInput) => {
        setTargets((prevTargets) => [
            ...prevTargets,
            {
                id: createId(),
                ...item,
                monthKey: selectedMonthKey,
            },
        ]);
    };

    const updateTarget = (
        id: string,
        item: TargetInput
    ) => {
        setTargets((prevTargets) =>
            prevTargets.map((target) =>
                target.id === id
                    ? {
                        ...target,
                        ...item,
                    }
                    : target
            )
        );
    };

    const deleteTarget = (id: string) => {
        setTargets((prevTargets) =>
            prevTargets.filter((target) => target.id !== id)
        );
    };

    const getPreviousMonthKey = (monthKey: string) => {
        const [month, year] = monthKey.split('-').map(Number);

        const date = new Date(year, month - 2, 1);

        const previousMonth = String(date.getMonth() + 1).padStart(2, '0');
        const previousYear = date.getFullYear();

        return `${previousMonth}-${previousYear}`;
    };

    const copyPreviousMonthTargets = () => {
        const previousMonthKey = getPreviousMonthKey(selectedMonthKey);

        const previousMonthTargets = targets.filter((target) => {
            return target.monthKey === previousMonthKey;
        });

        if (previousMonthTargets.length === 0) {
            Alert.alert(
                'Virhe',
                'Edelliseltä kuukaudelta ei löytynyt tavoitteita.'
            );
            return;
        }

        const currentMonthTargets = targets.filter((target) => {
            return target.monthKey === selectedMonthKey;
        });

        const copiedTargets = previousMonthTargets
            .filter((previousTarget) => {
                const alreadyExists = currentMonthTargets.some((currentTarget) => {
                    return currentTarget.type === previousTarget.type;
                });

                return !alreadyExists;
            })
            .map((target) => {
                return {
                    ...target,
                    id: createId(),
                    monthKey: selectedMonthKey,
                };
            });

        if (copiedTargets.length === 0) {
            Alert.alert(
                'Virhe',
                'Kaikki edellisen kuukauden tavoitteet ovat jo tässä kuukaudessa.'
            );
            return;
        }

        setTargets((previousTargets) => {
            return [...previousTargets, ...copiedTargets];
        });
    };

    return (
        <TargetsContext.Provider
            value={{
                targets: monthlyTargets,
                addTarget,
                updateTarget,
                deleteTarget,
                copyPreviousMonthTargets,
            }}
        >
            {children}
        </TargetsContext.Provider>
    );
}

export function useTargets() {
    const context = useContext(TargetsContext);

    if (!context) {
        throw new Error(
            'useTargets must be used inside TargetsProvider'
        );
    }

    return context;
}