import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import {
    Modal,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { stylesModal } from '../styles/stylesModal';

import Ionicons from '@expo/vector-icons/Ionicons';
import { Picker } from '@react-native-picker/picker';

import { expenseCategories } from '../../constants/expenseCategories';

export type CashflowType = 'Tulot' | 'Menot';

type Props = {
    visible: boolean;
    mode: 'add' | 'edit';

    onClose: () => void;
    onSave: () => void;
    onDelete?: () => void;

    selectedType: CashflowType;
    setSelectedType: (value: CashflowType) => void;

    selectedCategory: string;
    setSelectedCategory: (value: string) => void;

    amount: string;
    setAmount: (value: string) => void;

    date: Date;
    setDate: (value: Date) => void;

    onManageCategories: () => void;
    categoryOptions: string[];
};

const getExpenseCategoryList = () => {
    return [
        ...expenseCategories.Pakollinen,
        ...expenseCategories['Ei pakollinen'],
    ];
};

export default function CashflowModal({
    visible,
    mode,
    onClose,
    onSave,
    onDelete,
    selectedType,
    setSelectedType,
    selectedCategory,
    setSelectedCategory,
    amount,
    setAmount,
    date,
    setDate,
    onManageCategories,
    categoryOptions,
}: Props) {

    const [showDatePicker, setShowDatePicker] = useState(false);
    const formatDate = (value: Date) => {
        return value.toLocaleDateString('fi-FI', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });
    };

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
                                ? 'Lisää tapahtuma'
                                : 'Muokkaa tapahtumaa'}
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
                                setSelectedType(value as CashflowType)
                            }
                            enabled={mode === 'add'}
                            style={stylesModal.picker}
                        >
                            <Picker.Item label="Tulot" value="Tulot" />
                            <Picker.Item label="Menot" value="Menot" />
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

                        <Text style={stylesModal.euroSuffix}>€</Text>
                    </View>

                    <Text style={stylesModal.label}>Päivämäärä</Text>

                    <TouchableOpacity
                        style={styles.dateButton}
                        onPress={() => setShowDatePicker(true)}
                    >
                        <Text style={styles.dateButtonText}>
                            {formatDate(date)}
                        </Text>
                    </TouchableOpacity>

                    {showDatePicker && (
                        <DateTimePicker
                            value={date}
                            mode="date"
                            display="default"
                            onChange={(event, selectedDate) => {
                                setShowDatePicker(false);

                                if (selectedDate) {
                                    setDate(selectedDate);
                                }
                            }}
                        />
                    )}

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

const styles = StyleSheet.create({

    dateButton: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 12,
        padding: 15,
    },

    dateButtonText: {
        fontSize: 18,
    },

});