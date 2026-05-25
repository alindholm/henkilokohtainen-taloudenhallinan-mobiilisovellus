import { useState } from 'react';
import {
    Alert,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { stylesCard } from '../styles/stylesCard';

import TargetsModal from './TargetsModal';
import TargetsRow from './TargetsRow';

import { useCashflow } from '../context/CashflowContext';

import {
    TargetItem,
    TargetPeriod,
    TargetType,
    useTargets,
} from '../context/TargetsContext';

const targetTypeLabels: Record<TargetType, string> = {
    income: 'Tulot',
    expense: 'Menot',
    margin: 'Ylijäämä',
    savingsRate: 'Säästöaste',
};

export default function TargetsCard() {
    const {
        totalIncomeAmount,
        totalExpenseAmount,
        margin,
        savingsRate,
    } = useCashflow();

    const {
        targets,
        addTarget,
        updateTarget,
        deleteTarget,
        copyPreviousMonthTargets,
    } = useTargets();

    const [modalVisible, setModalVisible] = useState(false);
    const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
    const [editingId, setEditingId] = useState<string | null>(null);

    const [selectedType, setSelectedType] =
        useState<TargetType>('income');

    const [targetValue, setTargetValue] = useState('');

    const [selectedPeriod, setSelectedPeriod] =
        useState<TargetPeriod>('Kuukausi');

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

    const formatTargetValue = (
        type: TargetType,
        value: number
    ) => {
        if (type === 'savingsRate') {
            return `${value.toFixed(1).replace('.', ',')}%`;
        }

        return `${value}€`;
    };

    const parseTargetValue = (value: string) => {
        return Number(value.replace(',', '.'));
    };

    const openAddModal = () => {
        setModalMode('add');
        setEditingId(null);

        setSelectedType('income');
        setTargetValue('');
        setSelectedPeriod('Kuukausi');

        setModalVisible(true);
    };

    const openEditModal = (item: TargetItem) => {
        setModalMode('edit');
        setEditingId(item.id);

        setSelectedType(item.type);
        setTargetValue(item.targetValue.toString());
        setSelectedPeriod(item.period);

        setModalVisible(true);
    };

    const saveTarget = () => {
        const parsedValue = parseTargetValue(targetValue);

        if (!targetValue.trim() || Number.isNaN(parsedValue)) {
            Alert.alert('Virhe', 'Syötä kelvollinen tavoitearvo.');
            return;
        }

        const item = {
            type: selectedType,
            targetValue: parsedValue,
            period: selectedPeriod,
        };

        if (modalMode === 'add') {
            addTarget(item);
        }

        if (modalMode === 'edit' && editingId) {
            updateTarget(editingId, item);
        }

        setTargetValue('');
        setEditingId(null);
        setModalVisible(false);
    };

    const deleteTargetItem = () => {
        if (!editingId) return;

        Alert.alert(
            'Poista tavoite',
            'Haluatko varmasti poistaa tämän tavoitteen?',
            [
                {
                    text: 'Peruuta',
                    style: 'cancel',
                },
                {
                    text: 'Poista',
                    style: 'destructive',
                    onPress: () => {
                        deleteTarget(editingId);

                        setEditingId(null);
                        setModalVisible(false);
                    },
                },
            ]
        );
    };
    const openCopyPreviousMonthBudgetOptions = () => {
        Alert.alert(
            'Kopioi viime kuun budjetti',
            'Haluatko kopioida?',
            [
                {
                    text: 'Peruuta',
                    style: 'cancel',
                },
                {
                    text: 'Kyllä',
                    onPress: () => copyPreviousMonthTargets(),
                },

            ]
        );
    };

    return (
        <>
            <View style={stylesCard.card}>
                <View style={stylesCard.contentContainer}>
                    <Text style={stylesCard.title}>
                        Tavoitteet
                    </Text>

                    <View>
                        <View style={stylesCard.tableRow}>
                            <Text style={styles.headerCell}>Tyyppi</Text>
                            <Text style={styles.headerCell}>Tavoite</Text>
                            <Text style={styles.headerCell}>Todellinen</Text>
                            <Text style={styles.headerCell}>Ajanjakso</Text>
                        </View>
                        {targets.length === 0 ? (
                            <Text style={stylesCard.emptyText}>
                                Ei kirjauksia
                            </Text>
                        ) : (

                            targets.map((item) => {
                                const actualValue = getActualValue(item.type);

                                return (
                                    <TargetsRow
                                        key={item.id}
                                        type={targetTypeLabels[item.type]}
                                        actualValue={formatTargetValue(
                                            item.type,
                                            actualValue
                                        )}
                                        targetValue={formatTargetValue(
                                            item.type,
                                            item.targetValue
                                        )}
                                        period={item.period}
                                        onPress={() => openEditModal(item)}
                                    />
                                );
                            }))
                        }
                    </View>
                </View>

                <View>
                    <TouchableOpacity onPress={openAddModal}>
                        <Text style={styles.addButton}>
                            LISÄÄ +
                        </Text>
                    </TouchableOpacity>
                </View>

                <TargetsModal
                    visible={modalVisible}
                    mode={modalMode}
                    onClose={() => setModalVisible(false)}
                    onSave={saveTarget}
                    onDelete={deleteTargetItem}
                    selectedType={selectedType}
                    setSelectedType={setSelectedType}
                    targetValue={targetValue}
                    setTargetValue={setTargetValue}
                    selectedPeriod={selectedPeriod}
                    setSelectedPeriod={setSelectedPeriod}
                />
            </View>
            <TouchableOpacity
                style={styles.copyButton}
                onPress={openCopyPreviousMonthBudgetOptions}
            >
                <Text style={styles.copyButtonText}>
                    Kopioi viime kuun budjetti
                </Text>
            </TouchableOpacity>
        </>
    );
}

const styles = StyleSheet.create({
    headerCell: {
        flex: 1,
        textAlign: 'center',
        fontSize: 14,
        fontWeight: '700',
        color: '#777',
    },

    addButton: {
        color: '#0066ff',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 20,
        alignSelf: 'flex-end',
    },
    copyButton: {
        borderWidth: 1,
        borderColor: '#0066ff',
        borderRadius: 20,
        paddingVertical: 10,
        paddingHorizontal: 16,
        alignSelf: 'center',
        marginBottom: 16,
        marginTop: 16,
    },

    copyButtonText: {
        color: '#0066ff',
        fontSize: 15,
        fontWeight: '700',
    },
});