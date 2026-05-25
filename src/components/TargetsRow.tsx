import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

type Props = {
    type: string;
    actualValue: string;
    targetValue: string;
    period: string;
    onPress?: () => void;
};

export default function TargetsRow({
    type,
    actualValue,
    targetValue,
    period,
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
                <Text style={styles.cell}>{targetValue}</Text>
                <Text style={styles.cell}>{actualValue}</Text>
                <Text style={styles.cell}>{period}</Text>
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
        fontSize: 16,
    },
});