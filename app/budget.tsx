import MonthSwipe from '@/src/components/MonthSwipe';
import { StyleSheet, View } from 'react-native';
import BudgetCard from '../src/components/BudgetCard';

export default function BudgetScreen() {
    return (
        <MonthSwipe>
            <View style={styles.container}>
                <BudgetCard />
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