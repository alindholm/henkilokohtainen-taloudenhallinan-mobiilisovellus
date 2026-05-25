import { useState } from 'react';
import {
    Alert,
    Modal,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import Ionicons from '@expo/vector-icons/Ionicons';
import { Picker } from '@react-native-picker/picker';

type GroupOption = {
    label: string;
    value: string;
};

type Props = {
    visible: boolean;
    title: string;
    categories: string[];

    onClose: () => void;

    onAddCategory: (category: string) => void;
    onRenameCategory: (oldName: string, newName: string) => void;
    onDeleteCategory: (category: string) => void;

    groupOptions?: GroupOption[];
    selectedGroup?: string;
    onGroupChange?: (value: string) => void;
};

export default function CategoryManagementModal({
    visible,
    title,
    categories,
    onClose,
    onAddCategory,
    onRenameCategory,
    onDeleteCategory,
    groupOptions,
    selectedGroup,
    onGroupChange,
}: Props) {
    const [newCategory, setNewCategory] = useState('');
    const [editingCategory, setEditingCategory] = useState<string | null>(null);
    const [editingValue, setEditingValue] = useState('');

    const handleAdd = () => {
        const trimmed = newCategory.trim();

        if (!trimmed) {
            Alert.alert('Virhe', 'Syötä kategorian nimi.');
            return;
        }

        if (categories.includes(trimmed)) {
            Alert.alert('Virhe', 'Kategoria on jo olemassa.');
            return;
        }

        onAddCategory(trimmed);
        setNewCategory('');
    };

    const startEdit = (category: string) => {
        setEditingCategory(category);
        setEditingValue(category);
    };

    const saveEdit = () => {
        if (!editingCategory) return;

        const trimmed = editingValue.trim();

        if (!trimmed) {
            Alert.alert('Virhe', 'Syötä kategorian nimi.');
            return;
        }

        if (trimmed !== editingCategory && categories.includes(trimmed)) {
            Alert.alert('Virhe', 'Kategoria on jo olemassa.');
            return;
        }

        onRenameCategory(editingCategory, trimmed);

        setEditingCategory(null);
        setEditingValue('');
    };

    const confirmDelete = (category: string) => {
        Alert.alert(
            'Poista kategoria',
            `Haluatko varmasti poistaa kategorian "${category}"?`,
            [
                {
                    text: 'Peruuta',
                    style: 'cancel',
                },
                {
                    text: 'Poista',
                    style: 'destructive',
                    onPress: () => onDeleteCategory(category),
                },
            ]
        );
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
        >
            <View style={styles.overlay}>
                <View style={styles.modalCard}>

                    <View style={styles.header}>
                        <Text style={styles.title}>
                            {title}
                        </Text>

                        <TouchableOpacity onPress={onClose}>
                            <Text style={styles.closeButton}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    {groupOptions && selectedGroup && onGroupChange ? (
                        <>
                            <Text style={styles.label}>Kategorian tyyppi</Text>

                            <View style={styles.selectBox}>
                                <Picker
                                    selectedValue={selectedGroup}
                                    onValueChange={onGroupChange}
                                    style={styles.picker}
                                >
                                    {groupOptions.map((option) => (
                                        <Picker.Item
                                            key={option.value}
                                            label={option.label}
                                            value={option.value}
                                        />
                                    ))}
                                </Picker>
                            </View>
                        </>
                    ) : null}

                    <Text style={styles.label}>Uusi kategoria</Text>

                    <View style={styles.addRow}>
                        <TextInput
                            style={styles.input}
                            placeholder="Kategorian nimi"
                            value={newCategory}
                            onChangeText={setNewCategory}
                        />

                        <TouchableOpacity
                            style={styles.addButton}
                            onPress={handleAdd}
                        >
                            <Ionicons
                                name="add"
                                size={26}
                                color="white"
                            />
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.label}>Kategoriat</Text>

                    <View style={styles.categoryList}>
                        {categories.map((category) => (
                            <View
                                key={category}
                                style={styles.categoryRow}
                            >
                                {editingCategory === category ? (
                                    <TextInput
                                        style={styles.editInput}
                                        value={editingValue}
                                        onChangeText={setEditingValue}
                                        autoFocus
                                    />
                                ) : (
                                    <Text style={styles.categoryText}>
                                        {category}
                                    </Text>
                                )}

                                <View style={styles.rowActions}>
                                    {editingCategory === category ? (
                                        <TouchableOpacity onPress={saveEdit}>
                                            <Ionicons
                                                name="checkmark"
                                                size={24}
                                                color="#0066ff"
                                            />
                                        </TouchableOpacity>
                                    ) : (
                                        <TouchableOpacity
                                            onPress={() => startEdit(category)}
                                        >
                                            <Ionicons
                                                name="pencil"
                                                size={22}
                                                color="#555"
                                            />
                                        </TouchableOpacity>
                                    )}

                                    <TouchableOpacity
                                        onPress={() => confirmDelete(category)}
                                    >
                                        <Ionicons
                                            name="trash"
                                            size={22}
                                            color="#d9534f"
                                        />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ))}
                    </View>

                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },

    modalCard: {
        width: '88%',
        maxHeight: '85%',
        backgroundColor: 'white',
        borderRadius: 25,
        padding: 25,
    },

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 25,
    },

    title: {
        fontSize: 25,
        fontWeight: '700',
    },

    closeButton: {
        fontSize: 28,
    },

    label: {
        fontSize: 17,
        fontWeight: '600',
        marginTop: 18,
        marginBottom: 8,
    },

    selectBox: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 12,
        overflow: 'hidden',
        height: 52,
        justifyContent: 'center',
    },

    picker: {
        height: 52,
        width: '100%',
    },

    addRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },

    input: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 12,
        padding: 14,
        fontSize: 16,
    },

    addButton: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#0066ff',
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 12,
    },

    categoryList: {
        marginTop: 5,
    },

    categoryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderColor: '#eee',
    },

    categoryText: {
        fontSize: 17,
    },

    editInput: {
        flex: 1,
        fontSize: 17,
        borderBottomWidth: 1,
        borderColor: '#ccc',
        marginRight: 15,
    },

    rowActions: {
        flexDirection: 'row',
        gap: 18,
        alignItems: 'center',
    },
});