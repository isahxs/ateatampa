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

import { Feather } from '@react-native-vector-icons/feather';

import { cadastrarCliente } from '../../services/authService';
import { showAlert, showError, showConfirmation } from '../../utilities/alerts';
import { theme } from '../../theme';

import Logo from '../../components/Logo';

const initialFormData = {
    nome: '',
    email: '',
    senha: '',
    confirmarSenha: '',
};

export default function Cadastro() {
    const navigation = useNavigation();

    const [formData, setFormData] = useState(initialFormData);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [pressingLink, setPressingLink] = useState(false);

    const [loading, setLoading] = useState(false);

    const handleCadastro = async () => {
        if (loading || !validateForm()) {
            return;
        }

        try {
            setLoading(true);

            const result = await cadastrarCliente({
                nome: formData.nome,
                email: formData.email,
                senha: formData.senha,
            });

            if (!result.success) {
                showError(result.error);
                return;
            }

            showConfirmation('Conta Criada', 'Cadastro realizado com sucesso!', 'Continuar', () => {
                navigation.navigate('Login');
            });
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
        const nomeLimpo = formData.nome.trim();
        const emailLimpo = formData.email.trim();

        if (!nomeLimpo || !emailLimpo || !formData.senha || !formData.confirmarSenha) {
            showAlert('Campos Obrigatórios', 'Preencha todos os campos.');
            return false;
        }

        if (formData.senha.length < 8) {
            showAlert('Senha Inválida', 'A senha deve ter pelo menos seis caracteres.');
            return false;
        }

        if (formData.senha !== formData.confirmarSenha) {
            showAlert('Senhas Diferentes', 'As senhas não coincidem.');
            return false;
        }

        return true;
    };

    return (
        <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps='handled'
            >
                <Logo width={160} height={160} />

                <Text style={styles.title}>Crie Sua Conta</Text>

                <View style={styles.form}>
                    <View style={styles.group}>
                        <Text style={styles.label}>Nome</Text>

                        <TextInput
                            style={styles.input}
                            value={formData.nome}
                            onChangeText={(textInput) => handleChange('nome', textInput)}
                            autoCapitalize='words'
                            autoCorrect={false}
                            editable={!loading}
                            returnKeyType='next'
                            placeholder='Insira seu nome'
                            placeholderTextColor={theme.colors.muted}
                        />
                    </View>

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
                    </View>

                    <View style={styles.group}>
                        <Text style={styles.label}>Senha</Text>

                        <View>
                            <TextInput
                                style={[
                                    styles.input,
                                    {
                                        paddingRight: 48,
                                    },
                                ]}
                                value={formData.senha}
                                onChangeText={(textInput) => handleChange('senha', textInput)}
                                secureTextEntry={!showPassword}
                                textContentType='password'
                                autoComplete='password'
                                autoCapitalize='none'
                                autoCorrect={false}
                                editable={!loading}
                                returnKeyType='done'
                                placeholder='Insira sua senha'
                                placeholderTextColor={theme.colors.muted}
                            />

                            <TouchableOpacity
                                style={styles.inputIcon}
                                onPress={() => setShowPassword((currentValue) => !currentValue)}
                                disabled={loading}
                                accessibilityRole='button'
                            >
                                <Feather
                                    name={showPassword ? 'eye' : 'eye-off'}
                                    size={20}
                                    color={theme.colors.primary}
                                />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.group}>
                        <Text style={styles.label}>Confirmar Senha</Text>

                        <View>
                            <TextInput
                                style={[
                                    styles.input,
                                    {
                                        paddingRight: 48,
                                    },
                                ]}
                                value={formData.confirmarSenha}
                                onChangeText={(textInput) => handleChange('confirmarSenha', textInput)}
                                onSubmitEditing={handleCadastro}
                                secureTextEntry={!showConfirmPassword}
                                textContentType='password'
                                autoCapitalize='none'
                                autoCorrect={false}
                                editable={!loading}
                                returnKeyType='done'
                                placeholder='Confirme a senha'
                                placeholderTextColor={theme.colors.muted}
                            />

                            <TouchableOpacity
                                style={styles.inputIcon}
                                onPress={() => setShowConfirmPassword((currentValue) => !currentValue)}
                                disabled={loading}
                                accessibilityRole='button'
                            >
                                <Feather
                                    name={showConfirmPassword ? 'eye' : 'eye-off'}
                                    size={20}
                                    color={theme.colors.primary}
                                />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.group}>
                        <TouchableOpacity
                            style={[styles.btnRegister, loading && styles.btnDisabled]}
                            onPress={handleCadastro}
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
                                <Text style={[styles.btnRegisterText]}>Cadastrar</Text>
                            )}
                        </TouchableOpacity>

                        <View style={styles.linkSection}>
                            <Text style={styles.linkText}>Já possui uma conta? </Text>

                            <TouchableOpacity
                                onPressIn={() => setPressingLink(true)}
                                onPressOut={() => setPressingLink(false)}
                                onPress={() => navigation.navigate('Login')}
                                disabled={loading}
                                accessibilityRole='link'
                            >
                                <Text
                                    style={[
                                        styles.linkText,
                                        styles.emphasisText,
                                        pressingLink && theme.utils.textUnderline,
                                    ]}
                                >
                                    Realize Seu Login
                                </Text>
                            </TouchableOpacity>
                        </View>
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

    inputIcon: {
        position: 'absolute',
        top: '50%',
        right: 16,
        paddingVertical: theme.spacing[1],
        transform: [
            {
                translateY: -18,
            },
        ],
    },

    btnRegister: {
        backgroundColor: theme.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        height: 48,
        borderRadius: theme.borders.radius.full,
        marginTop: theme.spacing[3],
    },

    btnRegisterText: {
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
