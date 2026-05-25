import { useState } from 'react';
import {
    Alert,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { stylesCard } from '../styles/stylesCard';

import {
    PanGestureHandler,
    State,
} from 'react-native-gesture-handler';

import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';

import BudgetModal from './BudgetModal';
import BudgetRow from './BudgetRow';

import { ExpenseType } from '../../constants/expenseCategories';
import {
    BudgetItem,
    useBudget,
} from '../context/BudgetContext';
import { useCashflow } from '../context/CashflowContext';
import { useCategories } from '../context/CategoryContext';
import CategoryManagementModal from './CategoryManagementModal';



export default function BudgetCard() {

    const [categoryManagementVisible, setCategoryManagementVisible] = useState(false);

    const [currentPage, setCurrentPage] = useState(0);


    const [modalVisible, setModalVisible] = useState(false);
    const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [amount, setAmount] = useState('');
    const {
        monthlyBudgetItems,
        addBudgetItem,
        updateBudgetItem,
        deleteBudgetItem,
        renameBudgetCategoryInItems,
        copyPreviousMonthBudget,
    } = useBudget();
    const { getTotalExpensesByCategory } = useCashflow();
    const {
        expenseCategories,
        addExpenseCategory,
        renameExpenseCategory,
        deleteExpenseCategory,
    } = useCategories();
    const [selectedType, setSelectedType] = useState<ExpenseType>('Pakollinen');
    const [selectedCategory, setSelectedCategory] = useState(
        expenseCategories['Pakollinen'][0]
    );

    const currentExpenseType: ExpenseType =
        currentPage === 0 ? 'Pakollinen' : 'Ei pakollinen';

    const currentBudgetItems = monthlyBudgetItems.filter((item) => {
        return item.expenseType === currentExpenseType;
    });
    const currentTitle =
        currentPage === 0 ? 'Pakolliset' : 'Ei pakolliset';

    const total = currentBudgetItems.reduce((sum, item) => {
        return sum + item.amount;
    }, 0);

    const handleTypeChange = (type: ExpenseType) => {
        setSelectedType(type);
        setSelectedCategory(expenseCategories[type][0]);
    };
    const isExpenseCategoryInUse = (category: string) => {
        return monthlyBudgetItems.some((item) => item.category === category);
    };
    const handleRenameExpenseCategory = (
        oldName: string,
        newName: string
    ) => {
        renameExpenseCategory(selectedType, oldName, newName);
        renameBudgetCategoryInItems(oldName, newName);

        if (selectedCategory === oldName) {
            setSelectedCategory(newName);
        }
    };
    const handleDeleteExpenseCategory = (category: string) => {
        if (isExpenseCategoryInUse(category)) {
            Alert.alert(
                'Kategoria on käytössä',
                'Tätä kategoriaa ei voi poistaa, koska siihen on tallennettu dataa. Poista data ja yritä uudelleen'
            );
            return;
        }

        deleteExpenseCategory(selectedType, category);

        if (selectedCategory === category) {
            const remaining = expenseCategories[selectedType].filter(
                (item) => item !== category
            );

            setSelectedCategory(remaining[0] ?? '');
        }
    };

    const openAddModal = () => {
        const expenseType: ExpenseType =
            currentPage === 0 ? 'Pakollinen' : 'Ei pakollinen';

        setModalMode('add');
        setEditingId(null);

        setSelectedType(expenseType);
        setSelectedCategory(expenseCategories[expenseType][0] ?? '');
        setAmount('');

        setModalVisible(true);
    };

    const openEditModal = (item: BudgetItem) => {
        setModalMode('edit');
        setEditingId(item.id);

        setSelectedType(item.expenseType);
        setSelectedCategory(item.category);
        setAmount(item.amount.toString());

        setModalVisible(true);
    };

    const parseAmount = (value: string) => {
        return Number(value.replace(',', '.'));
    };

    const saveBudgetItem = () => {
        const parsedAmount = parseAmount(amount);

        if (!amount.trim() || Number.isNaN(parsedAmount)) {
            Alert.alert('Virhe', 'Syötä kelvollinen summa.');
            return;
        }

        const item = {
            category: selectedCategory,
            amount: parsedAmount,
            expenseType: selectedType,
        };

        if (modalMode === 'add') {
            addBudgetItem(item);
        }

        if (modalMode === 'edit' && editingId) {
            updateBudgetItem(editingId, item);
        }

        setAmount('');
        setEditingId(null);
        setModalVisible(false);
    };

    const deleteBudgetItemFromCard = () => {
        if (!editingId) return;

        Alert.alert(
            'Poista budjetti',
            'Haluatko varmasti poistaa tämän rivin?',
            [
                {
                    text: 'Peruuta',
                    style: 'cancel',
                },
                {
                    text: 'Poista',
                    style: 'destructive',
                    onPress: () => {
                        deleteBudgetItem(editingId);

                        setEditingId(null);
                        setModalVisible(false);
                    },
                },
            ]
        );
    };

    const translateX = useSharedValue(0);

    const handleSwipe = (event: any) => {
        if (event.nativeEvent.state !== State.END) return;

        const translationX = event.nativeEvent.translationX;

        // Swipe vasemmalle: Pakolliset -> Ei pakolliset
        if (translationX < -50 && currentPage < 1) {
            translateX.value = withTiming(-300, { duration: 150 });

            setTimeout(() => {
                setCurrentPage(currentPage + 1);

                translateX.value = 300;
                translateX.value = withTiming(0, { duration: 150 });
            }, 150);
        }

        // Swipe oikealle: Ei pakolliset -> Pakolliset
        if (translationX > 50 && currentPage > 0) {
            translateX.value = withTiming(300, { duration: 150 });

            setTimeout(() => {
                setCurrentPage(currentPage - 1);

                translateX.value = -300;
                translateX.value = withTiming(0, { duration: 150 });
            }, 150);
        }
    };
    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [{ translateX: translateX.value }],
        };
    });
    const openCopyPreviousMonthBudgetOptions = () => {
        Alert.alert(
            'Kopioi viime kuun budjetti',
            'Mitä haluat kopioida?',
            [
                {
                    text: 'Koko budjetti',
                    onPress: () => copyPreviousMonthBudget('all'),
                },
                {
                    text: 'Vain pakolliset',
                    onPress: () => copyPreviousMonthBudget('Pakollinen'),
                },
                {
                    text: 'Vain ei pakolliset',
                    onPress: () => copyPreviousMonthBudget('Ei pakollinen'),
                },
                {
                    text: 'Peruuta',
                    style: 'cancel',
                },
            ]
        );
    };
    return (
        <>
            <View style={stylesCard.card}>
                <PanGestureHandler onHandlerStateChange={handleSwipe}>
                    <Animated.View style={[stylesCard.contentContainer, animatedStyle]}>
                        <Text style={stylesCard.title}>
                            {currentTitle}
                        </Text>

                        <View>
                            <View style={stylesCard.tableRow}>
                                <Text style={styles.headerCell}>Tyyppi</Text>
                                <Text style={styles.headerCell}>Summa</Text>
                                <Text style={styles.headerCell}>Jäljellä</Text>
                            </View>
                            {currentBudgetItems.length === 0 ? (
                                <Text style={stylesCard.emptyText}>
                                    Ei kirjauksia
                                </Text>
                            ) : (
                                currentBudgetItems.map((item) => {
                                    const usedAmount = getTotalExpensesByCategory(item.category);
                                    const remainingAmount = item.amount - usedAmount;

                                    return (
                                        <BudgetRow
                                            key={item.id}
                                            type={item.category}
                                            amount={`${item.amount}€`}
                                            remaining={`${remainingAmount}€`}
                                            onPress={() => openEditModal(item)}
                                        />
                                    );
                                }))}
                        </View>

                        <View style={stylesCard.totalRow}>
                            <Text style={stylesCard.totalText}>Yhteensä</Text>
                            <Text style={stylesCard.totalText}>{total}€</Text>
                        </View>
                    </Animated.View>
                </PanGestureHandler>

                <View>
                    <TouchableOpacity onPress={openAddModal}>
                        <Text style={stylesCard.addButton}>
                            LISÄÄ +
                        </Text>
                    </TouchableOpacity>

                    <View style={stylesCard.pagination}>
                        {[0, 1].map((_, index) => (
                            <TouchableOpacity
                                key={index}
                                onPress={() => setCurrentPage(index)}
                            >
                                <View
                                    style={[
                                        stylesCard.dot,
                                        currentPage === index && stylesCard.activeDot,
                                    ]}
                                />
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <BudgetModal
                    visible={modalVisible}
                    mode={modalMode}
                    onClose={() => setModalVisible(false)}
                    onSave={saveBudgetItem}
                    onDelete={deleteBudgetItemFromCard}
                    amount={amount}
                    setAmount={setAmount}
                    selectedType={selectedType}
                    setSelectedType={handleTypeChange}
                    selectedCategory={selectedCategory}
                    setSelectedCategory={setSelectedCategory}
                    onManageCategories={() => setCategoryManagementVisible(true)}
                    categoryOptions={expenseCategories[selectedType]}
                />
                <CategoryManagementModal
                    visible={categoryManagementVisible}
                    title="Hallinnoi kategorioita"
                    categories={expenseCategories[selectedType]}
                    onClose={() => setCategoryManagementVisible(false)}
                    onAddCategory={(category) =>
                        addExpenseCategory(selectedType, category)
                    }
                    onRenameCategory={handleRenameExpenseCategory}
                    onDeleteCategory={handleDeleteExpenseCategory}
                />
            </View>
            <TouchableOpacity
                style={stylesCard.copyButton}
                onPress={openCopyPreviousMonthBudgetOptions}
            >
                <Text style={stylesCard.copyButtonText}>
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
        fontSize: 16,
        fontWeight: '700',
        color: '#777',
    },

});