import {
    StyleSheet,
    View
} from 'react-native';

import MonthSwipe from '@/src/components/MonthSwipe';
import TargetsCard from '../src/components/TargetsCard';

export default function TargetsScreen() {
    return (
        <MonthSwipe>
            <View style={styles.container}>
                <TargetsCard />
            </View>
        </MonthSwipe>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        paddingTop: 60,
        backgroundColor: '#f7f7f7',
    },

});