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
    TargetPeriod,
    TargetType,
} from '../context/TargetsContext';

type Props = {
    visible: boolean;
    mode: 'add' | 'edit';

    onClose: () => void;
    onSave: () => void;
    onDelete?: () => void;

    selectedType: TargetType;
    setSelectedType: (value: TargetType) => void;

    targetValue: string;
    setTargetValue: (value: string) => void;

    selectedPeriod: TargetPeriod;
    setSelectedPeriod: (value: TargetPeriod) => void;
};

export default function TargetsModal({
    visible,
    mode,
    onClose,
    onSave,
    onDelete,
    selectedType,
    setSelectedType,
    targetValue,
    setTargetValue,
    selectedPeriod,
    setSelectedPeriod,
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
                            {mode === 'add' ? 'Lisää tavoite' : 'Muokkaa tavoitetta'}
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
                                setSelectedType(value as TargetType)
                            }
                            style={stylesModal.picker}
                        >
                            <Picker.Item label="Tulot" value="income" />
                            <Picker.Item label="Menot" value="expense" />
                            <Picker.Item label="Ylijäämä" value="margin" />
                            <Picker.Item label="Säästöaste" value="savingsRate" />
                        </Picker>
                    </View>

                    <Text style={stylesModal.label}>Tavoitearvo</Text>

                    <View style={stylesModal.amountInputWrapper}>
                        <TextInput
                            style={stylesModal.amountInput}
                            placeholder="0"
                            value={targetValue}
                            onChangeText={setTargetValue}
                            keyboardType="numeric"
                        />

                        <Text style={stylesModal.euroSuffix}>
                            {selectedType === 'savingsRate' ? '%' : '€'}
                        </Text>
                    </View>

                    <Text style={stylesModal.label}>Ajanjakso</Text>

                    <View style={stylesModal.selectBox}>
                        <Picker
                            selectedValue={selectedPeriod}
                            onValueChange={(value) =>
                                setSelectedPeriod(value as TargetPeriod)
                            }
                            style={stylesModal.picker}
                        >
                            <Picker.Item label="Kuukausi" value="Kuukausi" />
                        </Picker>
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
