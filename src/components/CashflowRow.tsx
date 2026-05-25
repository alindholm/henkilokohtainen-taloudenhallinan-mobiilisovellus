import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

type Props = {
    type: string;
    amount: string;
    date: string;
    onPress?: () => void;
};

export default function CashflowRow({
    type,
    amount,
    date,
    onPress,
}: Props) {
    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.7}
            disabled={!onPress}
        >
            <View style={styles.tableRow}>
                <Text style={styles.cell}>{type}</Text>
                <Text style={styles.cell}>{amount}</Text>
                <Text style={styles.cell}>{date}</Text>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    tableRow: {
        flexDirection: 'row',
        marginBottom: 20,
        alignItems: 'center',
        backgroundColor: 'white',
    },

    cell: {
        flex: 1,
        textAlign: 'center',
        fontSize: 18,
    },
});