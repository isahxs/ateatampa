import { useState } from 'react';
import {
    StyleSheet,
    Platform,
    View,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    ActivityIndicator,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';

import { recuperarSenha } from '../../services/authService';
import { showAlert, showError, showSuccess } from '../../utilities/alerts';
import { theme } from '../../theme';

import Logo from '../../components/Logo';

const initialFormData = {
    email: '',
};

export default function EsqueceuSenha() {
    const navigation = useNavigation();

    const [formData, setFormData] = useState(initialFormData);
    const [pressingLink, setPressingLink] = useState(false);

    const [loading, setLoading] = useState(false);

    const handleRecuperarSenha = async () => {
        if (loading || !validateForm()) {
            return;
        }

        try {
            setLoading(true);

            const result = await recuperarSenha(formData.email);

            if (!result.success) {
                showError(result.error);
                return;
            }

            showSuccess('Se o e-mail estiver cadastrado, você receberá um link para redefinir sua senha.');

            navigation.navigate('Login');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (name, value) => {
        setFormData((currentFormData) => ({
            ...currentFormData,
            [name]: value,
        }));
    };

    const validateForm = () => {
        const emailLimpo = formData.email.trim();

        if (!emailLimpo) {
            showAlert('Aviso', 'Por favor, informe seu e-mail para recuperação de senha.');
            return false;
        }

        return true;
    };

    return (
        <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <ScrollView
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps='handled'
                showsVerticalScrollIndicator={false}
            >
                <Logo width={160} height={160} />

                <Text style={styles.title}>Recupere Sua Senha</Text>

                <View style={styles.form}>
                    <View style={styles.group}>
                        <Text style={styles.label}>Email</Text>

                        <TextInput
                            style={styles.input}
                            value={formData.email}
                            onChangeText={(textInput) => handleChange('email', textInput)}
                            keyboardType='email-address'
                            autoCapitalize='none'
                            autoCorrect={false}
                            editable={!loading}
                            returnKeyType='next'
                            placeholder='Insira seu e-mail'
                            placeholderTextColor={theme.colors.muted}
                        />

                        <View style={[theme.utils.alignEnd]}>
                            <TouchableOpacity
                                onPressIn={() => setPressingLink(true)}
                                onPressOut={() => setPressingLink(false)}
                                onPress={() => navigation.navigate('Login')}
                                disabled={loading}
                                accessibilityRole='link'
                            >
                                <Text style={[styles.linkText, pressingLink && theme.utils.textUnderline]}>
                                    Cancelar
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.group}>
                        <TouchableOpacity
                            style={[styles.btnSubmit, loading && styles.btnDisabled]}
                            onPress={handleRecuperarSenha}
                            disabled={loading}
                            accessibilityRole='button'
                            accessibilityState={{
                                disabled: loading,
                                busy: loading,
                            }}
                        >
                            {loading ? (
                                <ActivityIndicator color={theme.colors.light} />
                            ) : (
                                <Text style={styles.btnSubmitText}>Enviar</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: theme.colors.background,
        flex: 1,
    },

    content: {
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: theme.spacing[8],
        paddingBottom: theme.spacing[6],
    },

    title: {
        color: theme.colors.brand.maroon,
        fontFamily: theme.typography.fonts.story,
        fontSize: theme.typography.sizes.xl,
        marginBottom: theme.spacing[8],
    },

    form: {
        width: '100%',
    },

    group: {
        marginBottom: theme.spacing[4],
    },

    label: {
        color: theme.colors.dark,
        fontSize: theme.typography.sizes.sm,
        fontStyle: 'italic',
        marginBottom: theme.spacing[1],
    },

    input: {
        backgroundColor: theme.colors.brand.snow,
        fontStyle: 'italic',
        width: '100%',
        height: 48,
        paddingHorizontal: theme.spacing[4],
        borderWidth: 1,
        borderColor: theme.colors.primary,
        borderRadius: theme.borders.radius.sm,
        marginBottom: theme.spacing[2],
    },

    btnSubmit: {
        backgroundColor: theme.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        height: 48,
        borderRadius: theme.borders.radius.full,
        marginTop: theme.spacing[3],
    },

    btnSubmitText: {
        color: theme.colors.light,
        fontSize: theme.typography.sizes.base,
        fontStyle: 'italic',
    },

    btnDisabled: {
        opacity: 0.6,
    },

    linkSection: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: theme.spacing[4],
    },

    linkText: {
        color: theme.colors.mutedMedium,
        fontSize: theme.typography.sizes.sm,
        fontStyle: 'italic',
    },

    emphasisText: {
        color: theme.colors.brand.maroon,
        fontStyle: 'italic',
        fontWeight: theme.typography.weights.bold,
    },
});
