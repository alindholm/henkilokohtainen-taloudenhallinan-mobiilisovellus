import {
    StyleSheet,
    Text,
    View
} from 'react-native';


import MonthSwipe from '@/src/components/MonthSwipe';
import HomeCashflowCard from '../src/components/HomeCashflowCard';
import HomeTargetsCard from '../src/components/HomeTargetsCard';

export default function HomeScreen() {
    return (
        <MonthSwipe>
            <View style={styles.container}>
                <Text style={styles.greeting}>
                    Hei käyttäjä!
                </Text>

                <Text style={styles.subtitle}>
                    Kuukauden yhteenveto
                </Text>

                <HomeTargetsCard />

                <HomeCashflowCard />

                {/*  <TouchableOpacity style={styles.addButton}>
                    <Ionicons
                        name="add"
                        size={32}
                        color="white"
                    />
                </TouchableOpacity>*/}
            </View>
        </MonthSwipe>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f7f7f7',
        alignItems: 'center',
        paddingTop: 15,
    },

    greeting: {
        fontSize: 22,
        fontWeight: '700',
        marginBottom: 6,
    },

    subtitle: {
        fontSize: 17,
        color: '#666',
        marginBottom: 28,
    },


    addButton: {
        position: 'absolute',
        right: 24,
        bottom: 28,
        width: 58,
        height: 58,
        borderRadius: 29,
        backgroundColor: '#0066ff',
        justifyContent: 'center',
        alignItems: 'center',
    },
});