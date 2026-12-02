import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { theme } from '../../theme';
import Logo from '../Logo';

export default function Footer() {
    const navigation = useNavigation();
    const insets = useSafeAreaInsets();

    return (
        <View style={[styles.footer, { paddingBottom: 16 + insets.bottom }]}>
            <View style={styles.content}>
                <TouchableOpacity
                    onPress={() => navigation.navigate('Home')}
                    activeOpacity={0.8}
                    style={styles.logoButton}
                >
                    <Logo width={84} height={84} />
                </TouchableOpacity>

                <View style={styles.contatoBox}>
                    <Text style={styles.contact}>Contato</Text>

                    <TouchableOpacity
                        style={styles.whatsapp}
                        onPress={() => Linking.openURL('https://wa.me/5511977178338')}
                        activeOpacity={0.75}
                    >
                        <FontAwesome name="whatsapp" brand size={22} color="#FFFFFF" />
                        <Text style={styles.text}>(11) 97717-8338</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    footer: {
        width: '100%',
        backgroundColor: '#732257',
        paddingTop: 16,
        paddingHorizontal: 16,
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 28,
        minHeight: 84,
    },
    logoButton: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    contatoBox: {
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
    },
    contact: {
        fontFamily: theme.typography.fonts.story,
        fontSize: 24,
        lineHeight: 28,
        color: '#FFFFFF',
        includeFontPadding: false,
    },
    whatsapp: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    text: {
        fontFamily: theme.typography.fonts.story,
        fontSize: 16,
        lineHeight: 20,
        color: '#FFFFFF',
        includeFontPadding: false,
    },
});