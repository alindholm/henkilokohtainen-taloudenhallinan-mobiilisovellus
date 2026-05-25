import { ReactNode } from 'react';

import {
    StyleSheet,
    View,
} from 'react-native';

import {
    PanGestureHandler,
    State,
} from 'react-native-gesture-handler';

import { useMonth } from '../context/MonthContext';

type Props = {
    children: ReactNode;
};

export default function MonthSwipe({ children }: Props) {
    const {
        goToPreviousMonth,
        goToNextMonth,
    } = useMonth();

    const handleSwipe = (event: any) => {
        if (event.nativeEvent.state !== State.END) return;

        const translationX = event.nativeEvent.translationX;
        const translationY = event.nativeEvent.translationY;

        const isHorizontalSwipe =
            Math.abs(translationX) > Math.abs(translationY);

        if (!isHorizontalSwipe) return;

        if (translationX < -60) {
            goToNextMonth();
            return;
        }

        if (translationX > 60) {
            goToPreviousMonth();
        }
    };

    return (
        <PanGestureHandler onHandlerStateChange={handleSwipe}>
            <View style={styles.container}>
                {children}
            </View>
        </PanGestureHandler>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});