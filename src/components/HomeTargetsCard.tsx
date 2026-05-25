import {
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { useCashflow } from '../context/CashflowContext';

import {
    TargetType,
    useTargets,
} from '../context/TargetsContext';

const targetTypeLabels: Record<TargetType, string> = {
    income: 'Tulot',
    expense: 'Menot',
    margin: 'Ylijäämä',
    savingsRate: 'Säästöaste',
};

export default function HomeTargetsCard() {
    const {
        totalIncomeAmount,
        totalExpenseAmount,
        margin,
        savingsRate,
    } = useCashflow();

    const { targets } = useTargets();

    const getActualValue = (type: TargetType) => {
        switch (type) {
            case 'income':
                return totalIncomeAmount;

            case 'expense':
                return totalExpenseAmount;

            case 'margin':
                return margin;

            case 'savingsRate':
                return savingsRate;

            default:
                return 0;
        }
    };

    const getDifference = (
        type: TargetType,
        actualValue: number,
        targetValue: number
    ) => {
        if (type === 'expense') {
            return targetValue - actualValue;
        }

        return actualValue - targetValue;
    };

    const formatValue = (
        type: TargetType,
        value: number
    ) => {
        if (type === 'savingsRate') {
            return `${value.toFixed(1).replace('.', ',')} %`;
        }

        return `${value} €`;
    };

    return (
        <View style={styles.card}>
            <Text style={styles.title}>
                Tavoitteet
            </Text>

            <Text style={styles.period}>
                Kuukausi
            </Text>

            <View style={styles.tableRow}>
                <Text style={styles.headerCell}>Tyyppi</Text>
                <Text style={styles.headerCell}>Tavoite</Text>
                <Text style={styles.headerCell}>Todellinen</Text>
                <Text style={styles.headerCell}>Erotus</Text>
            </View>

            {targets.length === 0 ? (
                <Text style={styles.emptyText}>
                    Ei kirjauksia
                </Text>
            ) : (

                targets.map((target) => {
                    const actualValue = getActualValue(target.type);
                    const difference = getDifference(
                        target.type,
                        actualValue,
                        target.targetValue
                    );

                    const isPositive = difference >= 0;

                    return (
                        <View
                            key={target.id}
                            style={styles.tableRow}
                        >
                            <Text style={styles.cell}>
                                {targetTypeLabels[target.type]}
                            </Text>

                            <Text style={styles.cell}>
                                {formatValue(
                                    target.type,
                                    target.targetValue
                                )}
                            </Text>

                            <Text style={styles.cell}>
                                {formatValue(
                                    target.type,
                                    actualValue
                                )}
                            </Text>

                            <Text
                                style={[
                                    styles.cell,
                                    isPositive
                                        ? styles.positive
                                        : styles.negative,
                                ]}
                            >
                                {formatValue(
                                    target.type,
                                    difference
                                )}
                            </Text>
                        </View>
                    );
                }))}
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
    emptyText: {
        textAlign: 'center',
        color: '#777',
        fontSize: 15,
        marginVertical: 20,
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

    positive: {
        color: '#2e8b57',
        fontWeight: '600',
    },

    negative: {
        color: '#d9534f',
        fontWeight: '600',
    },
});