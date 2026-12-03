import {
    StyleSheet,
    View,
    ScrollView
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { theme } from '../../theme';

import Footer from '../Footer';

export default function Page({ children, footer = true }) {
    const insets = useSafeAreaInsets();

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={theme.utils.flex1}
            showsVerticalScrollIndicator={false}
        >
            <View style={[styles.content, !footer && { paddingBottom: theme.spacing[6] + insets.bottom }]}>
                {children}
            </View>

            {
                footer &&
                <Footer />
            }
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: theme.colors.background,
        flex: 1,
    },

    content: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: theme.spacing[6],
    },
});
