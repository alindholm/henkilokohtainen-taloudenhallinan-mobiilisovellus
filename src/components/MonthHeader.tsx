import {
    StyleSheet,
    Text
} from 'react-native';

import { useMonth } from '../context/MonthContext';

export default function MonthHeader() {
    const {
        selectedMonthLabel,
    } = useMonth();

    return (
        <Text style={styles.monthText}>
            {selectedMonthLabel}
        </Text>
    );
}

const styles = StyleSheet.create({
    monthText: {
        fontSize: 18,
        fontWeight: '700',
        textTransform: 'capitalize',
        alignItems: 'center'
    },
});