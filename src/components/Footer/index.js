import { StyleSheet, View, Text, TouchableOpacity, Linking } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import { FontAwesome } from '@react-native-vector-icons/fontawesome';

import { showError } from '../../utilities/alerts';
import { theme } from '../../theme';

import Logo from '../Logo';

const whatsappNumber = process.env.EXPO_PUBLIC_WHATSAPP_NUMBER;

export default function Footer() {
    const navigation = useNavigation();
    const insets = useSafeAreaInsets();

    const normalizedWhatsAppNumber = (whatsappNumber || '').replace(/\D/g, '');

    const formattedWhatsAppNumber = formatWhatsAppNumber(normalizedWhatsAppNumber);

    const handleLogoPress = () => {
        navigation.navigate('Home');
    };

    const handleWhatsAppPress = async () => {
        if (!normalizedWhatsAppNumber) {
            showError('O número de WhatsApp não está configurado.');

            return;
        }

        const whatsappUrl = `https://wa.me/${normalizedWhatsAppNumber}`;

        try {
            await Linking.openURL(whatsappUrl);
        } catch (error) {
            console.error('Erro ao abrir WhatsApp:', error);

            showError('Não foi possível abrir o WhatsApp.');
        }
    };

    return (
        <View
            style={[
                styles.footer,
                {
                    paddingBottom: theme.spacing[4] + insets.bottom,
                },
            ]}
        >
            <TouchableOpacity
                onPress={handleLogoPress}
                accessibilityRole='button'
                accessibilityLabel='Ir para a lista de produtos'
            >
                <Logo width={100} height={100} />
            </TouchableOpacity>

            <View style={styles.contactBox}>
                <Text style={styles.contactTitle}>Contato</Text>

                <TouchableOpacity
                    style={styles.whatsAppButton}
                    onPress={handleWhatsAppPress}
                    disabled={!normalizedWhatsAppNumber}
                    accessibilityRole='link'
                    accessibilityLabel={
                        formattedWhatsAppNumber
                            ? `Abrir conversa no WhatsApp com o número ${formattedWhatsAppNumber}`
                            : 'WhatsApp não configurado'
                    }
                    accessibilityState={{
                        disabled: !normalizedWhatsAppNumber,
                    }}
                >
                    <FontAwesome name='whatsapp' size={26} color={theme.colors.light} />

                    <Text style={styles.contactText}>{formattedWhatsAppNumber || 'Número indisponível'}</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

function formatWhatsAppNumber(phoneNumber) {
    const match = phoneNumber.match(/^55(\d{2})(\d{4,5})(\d{4})$/);

    if (!match) {
        return phoneNumber;
    }

    const [, areaCode, firstPart, lastPart] = match;

    return `+55 (${areaCode}) ${firstPart}-${lastPart}`;
}

const styles = StyleSheet.create({
    footer: {
        backgroundColor: theme.colors.primary,
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        gap: theme.spacing[4],
        width: '100%',
        paddingTop: theme.spacing[4],
        paddingHorizontal: theme.spacing[4],
    },

    contactBox: {
        alignItems: 'center',
        gap: theme.spacing[2],
    },

    contactTitle: {
        color: theme.colors.light,
        fontFamily: theme.typography.fonts.story,
        fontSize: theme.typography.sizes.xl,
    },

    whatsAppButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing[2],
        minHeight: 44,
        paddingHorizontal: theme.spacing[2],
    },

    contactText: {
        color: theme.colors.light,
        fontFamily: theme.typography.fonts.story,
        fontSize: theme.typography.sizes.sm,
    },
});
