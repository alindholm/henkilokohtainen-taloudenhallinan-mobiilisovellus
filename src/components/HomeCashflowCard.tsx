import { useState } from 'react';

import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

import { useCashflow } from '../context/CashflowContext';

import {
    PanGestureHandler,
    State,
} from 'react-native-gesture-handler';

import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';

type SummaryItem = {
    category: string;
    amount: number;
};

export default function HomeCashflowCard() {
    const {
        monthlyIncomes,
        monthlyExpenses,
    } = useCashflow();

    const [currentPage, setCurrentPage] = useState(0);

    const groupByCategory = (
        items: { category: string; amount: number }[]
    ): SummaryItem[] => {
        const grouped = items.reduce<Record<string, number>>(
            (result, item) => {
                result[item.category] =
                    (result[item.category] ?? 0) + item.amount;

                return result;
            },
            {}
        );

        return Object.entries(grouped)
            .map(([category, amount]) => ({
                category,
                amount,
            }))
            .filter((item) => item.amount > 0);
    };

    const incomeSummary = groupByCategory(monthlyIncomes);
    const expenseSummary = groupByCategory(monthlyExpenses);

    const currentItems =
        currentPage === 0 ? incomeSummary : expenseSummary;

    const currentTitle =
        currentPage === 0 ? 'Tulot' : 'Menot';

    const totalAmount = currentItems.reduce((sum, item) => {
        return sum + item.amount;
    }, 0);

    const formatCurrency = (value: number) => {
        return `${value} €`;
    };

    // swipe animation logic
    const translateX = useSharedValue(0);

    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [{ translateX: translateX.value }],
        };
    });

    const handleSwipe = (event: any) => {
        if (event.nativeEvent.state !== State.END) return;

        const translationX = event.nativeEvent.translationX;

        // Swipe vasemmalle: Tulot -> Menot
        if (translationX < -50 && currentPage < 1) {
            translateX.value = withTiming(-300, { duration: 150 });

            setTimeout(() => {
                setCurrentPage(currentPage + 1);

                translateX.value = 300;
                translateX.value = withTiming(0, { duration: 150 });
            }, 150);
        }

        // Swipe oikealle: Menot -> Tulot
        if (translationX > 50 && currentPage > 0) {
            translateX.value = withTiming(300, { duration: 150 });

            setTimeout(() => {
                setCurrentPage(currentPage - 1);

                translateX.value = -300;
                translateX.value = withTiming(0, { duration: 150 });
            }, 150);
        }
    };

    return (
        <View style={styles.card}>
            <PanGestureHandler onHandlerStateChange={handleSwipe}>
                <Animated.View style={[animatedStyle]}>
                    <Text style={styles.title}>
                        Tulot ja menot
                    </Text>

                    <Text style={styles.period}>
                        {currentTitle}
                    </Text>

                    <View style={styles.tableRow}>
                        <Text style={styles.headerCell}>Tyyppi</Text>
                        <Text style={styles.headerCell}>Summa</Text>
                        <Text style={styles.headerCell}>Vuoden alusta</Text>
                    </View>

                    {currentItems.length === 0 ? (
                        <Text style={styles.emptyText}>
                            Ei kirjauksia
                        </Text>
                    ) : (
                        currentItems.map((item) => (
                            <View
                                key={item.category}
                                style={styles.tableRow}
                            >
                                <Text style={styles.cell}>
                                    {item.category}
                                </Text>

                                <Text style={styles.cell}>
                                    {formatCurrency(item.amount)}
                                </Text>

                                <Text style={styles.cell}>
                                    {formatCurrency(item.amount)}
                                </Text>
                            </View>
                        ))
                    )}

                    <View style={styles.totalRow}>
                        <Text style={styles.totalText}>
                            Yhteensä
                        </Text>

                        <Text style={styles.totalText}>
                            {formatCurrency(totalAmount)}
                        </Text>

                        <Text style={styles.totalText}>
                            {formatCurrency(totalAmount)}
                        </Text>
                    </View>
                </Animated.View>
            </PanGestureHandler>
            <View style={styles.pagination}>
                {['Tulot', 'Menot'].map((_, index) => (
                    <TouchableOpacity
                        key={index}
                        onPress={() => setCurrentPage(index)}
                    >
                        <View
                            style={[
                                styles.dot,
                                currentPage === index &&
                                styles.activeDot,
                            ]}
                        />
                    </TouchableOpacity>
                ))}
            </View>

        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        width: '90%',
        backgroundColor: 'white',
        borderRadius: 25,
        borderWidth: 1,
        borderColor: '#ddd',
        padding: 20,
        marginBottom: 20,
        overflow: 'hidden',

    },

    title: {
        fontSize: 24,
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: 8,
    },

    period: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginBottom: 20,
    },

    tableRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },

    headerCell: {
        flex: 1,
        textAlign: 'center',
        fontSize: 14,
        fontWeight: '700',
        color: '#777',
    },

    cell: {
        flex: 1,
        textAlign: 'center',
        fontSize: 14,
    },

    emptyText: {
        textAlign: 'center',
        color: '#777',
        fontSize: 15,
        marginVertical: 20,
    },

    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderTopWidth: 1,
        borderColor: '#ccc',
        paddingTop: 18,
        marginTop: 10,
    },

    totalText: {
        flex: 1,
        textAlign: 'center',
        fontSize: 16,
        fontWeight: '700',
    },

    pagination: {
        flexDirection: 'row',
        alignSelf: 'center',
        marginTop: 18,
    },

    dot: {
        width: 14,
        height: 14,
        borderRadius: 7,
        borderWidth: 1,
        borderColor: '#666',
        marginHorizontal: 5,
    },

    activeDot: {
        backgroundColor: '#333',
    },
});