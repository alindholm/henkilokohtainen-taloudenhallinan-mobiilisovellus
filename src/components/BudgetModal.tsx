import Ionicons from '@expo/vector-icons/Ionicons';
import { Picker } from '@react-native-picker/picker';
import {
    Modal,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { stylesModal } from '../styles/stylesModal';

import {
    ExpenseType,
    expenseTypes,
} from '../../constants/expenseCategories';

type Props = {
    visible: boolean;
    mode: 'add' | 'edit';

    onClose: () => void;
    onSave: () => void;
    onDelete?: () => void;

    amount: string;
    setAmount: (value: string) => void;

    selectedType: ExpenseType;
    setSelectedType: (value: ExpenseType) => void;

    selectedCategory: string;
    setSelectedCategory: (value: string) => void;

    onManageCategories: () => void;
    categoryOptions: string[];

};

export default function BudgetModal({
    visible,
    mode,
    onClose,
    onSave,
    onDelete,
    amount,
    setAmount,
    selectedType,
    setSelectedType,
    selectedCategory,
    setSelectedCategory,
    onManageCategories,
    categoryOptions,
}: Props) {
    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
        >
            <View style={stylesModal.overlay}>
                <View style={stylesModal.modalCard}>
                    <View style={stylesModal.header}>
                        <Text style={stylesModal.title}>
                            {mode === 'add'
                                ? 'Lisää budjettiin'
                                : 'Muokkaa budjettia'}
                        </Text>

                        <TouchableOpacity onPress={onClose}>
                            <Text style={stylesModal.closeButton}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    <Text style={stylesModal.label}>Tyyppi</Text>

                    <View style={stylesModal.selectBox}>
                        <Picker
                            selectedValue={selectedType}
                            onValueChange={(value) =>
                                setSelectedType(value as ExpenseType)
                            }
                            style={stylesModal.picker}
                        >
                            {expenseTypes.map((type) => (
                                <Picker.Item
                                    key={type}
                                    label={type}
                                    value={type}
                                />
                            ))}
                        </Picker>

                    </View>

                    <Text style={stylesModal.label}>Kategoria</Text>

                    <View style={stylesModal.selectBox}>
                        <Picker
                            selectedValue={selectedCategory}
                            onValueChange={(value) => setSelectedCategory(value)}
                            style={stylesModal.picker}
                        >
                            {categoryOptions.map((category) => (
                                <Picker.Item
                                    key={category}
                                    label={category}
                                    value={category}
                                />
                            ))}
                        </Picker>
                    </View>
                    <TouchableOpacity
                        onPress={onManageCategories}
                    >
                        <Text style={stylesModal.manageCategoriesText}>
                            Hallinnoi kategorioita
                        </Text>
                    </TouchableOpacity>

                    <Text style={stylesModal.label}>Summa</Text>

                    <View style={stylesModal.amountInputWrapper}>
                        <TextInput
                            style={stylesModal.amountInput}
                            placeholder="0"
                            value={amount}
                            onChangeText={setAmount}
                            keyboardType="numeric"
                        />

                        <Text style={stylesModal.euroSuffix}>
                            €
                        </Text>
                    </View>

                    <View style={stylesModal.modalActions}>
                        {mode === 'edit' && onDelete ? (
                            <TouchableOpacity
                                style={stylesModal.deleteButton}
                                onPress={onDelete}
                            >
                                <Text style={stylesModal.deleteButtonText}>
                                    Poista
                                </Text>
                            </TouchableOpacity>
                        ) : (
                            <View />
                        )}

                        <TouchableOpacity
                            style={stylesModal.saveButton}
                            onPress={onSave}
                        >
                            <Ionicons
                                name="checkmark"
                                size={28}
                                color="white"
                            />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}
