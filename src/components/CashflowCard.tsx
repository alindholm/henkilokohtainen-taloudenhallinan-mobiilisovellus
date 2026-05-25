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

import { ExpenseType } from '../../constants/expenseCategories';
import {
    ExpenseItem,
    IncomeItem,
    useCashflow,
} from '../context/CashflowContext';
import { useCategories } from '../context/CategoryContext';
import CashflowModal, { CashflowType } from './CashflowModal';
import CashflowRow from './CashflowRow';
import CategoryManagementModal from './CategoryManagementModal';

type CashflowItem = IncomeItem | ExpenseItem;

export default function CashflowCard() {
    const {
        incomes,
        expenses,
        addIncome,
        updateIncome,
        deleteIncome,
        addExpense,
        updateExpense,
        deleteExpense,
        renameIncomeCategoryInItems,
        renameExpenseCategoryInItems,
        monthlyIncomes,
        monthlyExpenses
    } = useCashflow();
    const {
        expenseCategories,
        incomeCategories,
        addExpenseCategory,
        renameExpenseCategory,
        deleteExpenseCategory,
        addIncomeCategory,
        renameIncomeCategory,
        deleteIncomeCategory,
    } = useCategories();

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('fi-FI', {
            day: '2-digit',
            month: '2-digit',
        });
    };

    const [modalVisible, setModalVisible] = useState(false);
    const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
    const [editingId, setEditingId] = useState<string | null>(null);

    const [categoryManagementVisible, setCategoryManagementVisible] = useState(false);
    const [categoryManagementExpenseType, setCategoryManagementExpenseType] =
        useState<ExpenseType>('Pakollinen');
    const [selectedType, setSelectedType] = useState<CashflowType>('Tulot');
    const [selectedCategory, setSelectedCategory] = useState<string>(incomeCategories[0]);
    const expenseCategoryList = [
        ...expenseCategories.Pakollinen,
        ...expenseCategories['Ei pakollinen'],
    ];
    const currentCategoryOptions =
        selectedType === 'Tulot'
            ? incomeCategories
            : expenseCategoryList;

    const [amount, setAmount] = useState('');
    const [date, setDate] = useState<Date>(new Date());


    const [currentPage, setCurrentPage] = useState(0);

    const currentItems =
        currentPage === 0 ? monthlyIncomes : monthlyExpenses;

    const currentTitle =
        currentPage === 0 ? 'Tulot' : 'Menot';

    const translateX = useSharedValue(0);

    const totalAmount = currentItems.reduce((sum, item) => {
        return sum + item.amount;
    }, 0);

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
    const handleCashflowTypeChange = (type: CashflowType) => {
        setSelectedType(type);

        if (type === 'Tulot') {
            setSelectedCategory(incomeCategories[0]);
        } else {
            setSelectedCategory(expenseCategoryList[0]);
        }
    };
    const isCashflowCategoryInUse = (category: string) => {
        return (
            incomes.some((item) => item.category === category) ||
            expenses.some((item) => item.category === category)
        );
    };
    const handleRenameIncomeCategory = (
        oldName: string,
        newName: string
    ) => {
        renameIncomeCategory(oldName, newName);
        renameIncomeCategoryInItems(oldName, newName);

        if (selectedCategory === oldName) {
            setSelectedCategory(newName);
        }
    };
    const handleRenameExpenseCategory = (
        oldName: string,
        newName: string
    ) => {
        renameExpenseCategory(categoryManagementExpenseType, oldName, newName);
        renameExpenseCategoryInItems(oldName, newName);

        if (selectedCategory === oldName) {
            setSelectedCategory(newName);
        }
    };
    const handleDeleteIncomeCategory = (category: string) => {
        if (isCashflowCategoryInUse(category)) {
            Alert.alert(
                'Kategoria on käytössä',
                'Tätä kategoriaa ei voi poistaa, koska siihen on tallennettu dataa. Poista data ja yritä uudelleen'
            );
            return;
        }

        deleteIncomeCategory(category);

        if (selectedCategory === category) {
            const remaining = incomeCategories.filter(
                (item) => item !== category
            );

            setSelectedCategory(remaining[0] ?? '');
        }
    };
    const handleDeleteExpenseCategory = (category: string) => {
        if (isCashflowCategoryInUse(category)) {
            Alert.alert(
                'Kategoria on käytössä',
                'Tätä kategoriaa ei voi poistaa, koska sitä käytetään olemassa olevissa riveissä.'
            );
            return;
        }

        deleteExpenseCategory(categoryManagementExpenseType, category);

        if (selectedCategory === category) {
            const remaining = expenseCategories[categoryManagementExpenseType].filter(
                (item) => item !== category
            );

            setSelectedCategory(remaining[0] ?? '');
        }
    };

    const openAddModal = () => {
        const type: CashflowType =
            currentPage === 0 ? 'Tulot' : 'Menot';

        setModalMode('add');
        setEditingId(null);

        setSelectedType(type);
        setSelectedCategory(
            type === 'Tulot'
                ? incomeCategories[0]
                : expenseCategoryList[0]
        );

        setAmount('');
        setDate(new Date());

        setModalVisible(true);
    };

    const openEditModal = (item: CashflowItem) => {
        const type: CashflowType =
            currentPage === 0 ? 'Tulot' : 'Menot';

        setModalMode('edit');
        setEditingId(item.id);

        setSelectedType(type);
        setSelectedCategory(item.category);
        setAmount(item.amount.toString());
        setDate(item.date);

        setModalVisible(true);
    };
    const parseAmount = (value: string) => {
        return Number(value.replace(',', '.'));
    };
    const saveCashflowItem = () => {
        const parsedAmount = parseAmount(amount);

        if (!amount.trim() || Number.isNaN(parsedAmount)) {
            Alert.alert('Virhe', 'Syötä kelvollinen summa.');
            return;
        }

        const item = {
            category: selectedCategory,
            amount: parsedAmount,
            date,
        };

        if (modalMode === 'add') {
            if (selectedType === 'Tulot') {
                addIncome(item);
                setCurrentPage(0);
            } else {
                addExpense(item);
                setCurrentPage(1);
            }
        }

        if (modalMode === 'edit' && editingId) {
            if (selectedType === 'Tulot') {
                updateIncome(editingId, item);
            } else {
                updateExpense(editingId, item);
            }
        }

        setAmount('');
        setEditingId(null);
        setModalVisible(false);
    };
    const deleteCashflowItem = () => {
        if (!editingId) return;

        Alert.alert(
            'Poista tapahtuma',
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
                        if (selectedType === 'Tulot') {
                            deleteIncome(editingId);
                        } else {
                            deleteExpense(editingId);
                        }

                        setEditingId(null);
                        setModalVisible(false);
                    },
                },
            ]
        );
    };

    return (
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
                            <Text style={styles.headerCell}>pvm</Text>
                        </View>

                        {currentItems.length === 0 ? (
                            <Text style={stylesCard.emptyText}>
                                Ei kirjauksia
                            </Text>
                        ) : (
                            currentItems.map((item) => (
                                <CashflowRow
                                    key={item.id}
                                    type={item.category}
                                    amount={`${item.amount}€`}
                                    date={formatDate(item.date)}
                                    onPress={() => openEditModal(item)}
                                />
                            ))
                        )}
                    </View>

                    <View style={stylesCard.totalRow}>
                        <Text style={stylesCard.totalText}>Yhteensä</Text>
                        <Text style={stylesCard.totalText}>{totalAmount}€</Text>
                    </View>
                </Animated.View>
            </PanGestureHandler>

            <View>
                <TouchableOpacity
                    onPress={openAddModal}
                >
                    <Text style={stylesCard.addButton}>
                        LISÄÄ +
                    </Text>
                </TouchableOpacity>

                <View style={stylesCard.pagination}>
                    {['Tulot', 'Menot'].map((_, index) => (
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
            <CashflowModal
                visible={modalVisible}
                mode={modalMode}
                onClose={() => setModalVisible(false)}
                onSave={saveCashflowItem}
                onDelete={deleteCashflowItem}
                selectedType={selectedType}
                setSelectedType={handleCashflowTypeChange}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                amount={amount}
                setAmount={setAmount}
                date={date}
                setDate={setDate}
                onManageCategories={() => setCategoryManagementVisible(true)}
                categoryOptions={currentCategoryOptions}
            />
            <CategoryManagementModal
                visible={categoryManagementVisible}
                title="Hallinnoi kategorioita"
                categories={
                    selectedType === 'Tulot'
                        ? incomeCategories
                        : expenseCategories[categoryManagementExpenseType]
                }
                onClose={() => setCategoryManagementVisible(false)}
                onAddCategory={(category) => {
                    if (selectedType === 'Tulot') {
                        addIncomeCategory(category);
                    } else {
                        addExpenseCategory(categoryManagementExpenseType, category);
                    }
                }}
                onRenameCategory={
                    selectedType === 'Tulot'
                        ? handleRenameIncomeCategory
                        : handleRenameExpenseCategory
                }
                onDeleteCategory={
                    selectedType === 'Tulot'
                        ? handleDeleteIncomeCategory
                        : handleDeleteExpenseCategory
                }
                groupOptions={
                    selectedType === 'Menot'
                        ? [
                            { label: 'Pakollinen', value: 'Pakollinen' },
                            { label: 'Ei pakollinen', value: 'Ei pakollinen' },
                        ]
                        : undefined
                }
                selectedGroup={
                    selectedType === 'Menot'
                        ? categoryManagementExpenseType
                        : undefined
                }
                onGroupChange={
                    selectedType === 'Menot'
                        ? (value) => setCategoryManagementExpenseType(value as ExpenseType)
                        : undefined
                }
            />
        </View>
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