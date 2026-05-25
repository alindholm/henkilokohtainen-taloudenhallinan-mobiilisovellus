import CashflowCard from '@/src/components/CashflowCard';
import MonthSwipe from '@/src/components/MonthSwipe';
import { StyleSheet, View } from 'react-native';

export default function BudgetScreen() {
    return (
        <MonthSwipe><View style={styles.container}>
            <CashflowCard />
        </View>
        </MonthSwipe>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});