import {
    StyleSheet,
    View,
    TouchableOpacity
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Feather } from '@react-native-vector-icons/feather';

import { useAuth } from '../../hooks/useAuth';
import { theme } from '../../theme';

import Logo from '../Logo';

export default function Header({ navigation, route, navigationMode = 'drawer' }) {
    const insets = useSafeAreaInsets();
    const { user, loading } = useAuth();

    const isDrawerMode = navigationMode === 'drawer';

    const currentRouteName = route?.name || navigation.getState()?.routes[navigation.getState()?.index]?.name;

    const emTelaDeAuth = currentRouteName === 'Cadastro' || currentRouteName === 'Login' || currentRouteName === 'Esqueceu Senha';

    const handleLogoPress = () => {
        if (isDrawerMode) {
            navigation.jumpTo('Home');
            return;
        }

        navigation.navigate('Main', {
            screen: 'Home',
        });
    };

    const handleNavigationPress = () => {
        if (isDrawerMode) {
            navigation.openDrawer();
            return;
        }

        if (navigation.canGoBack()) {
            navigation.goBack();
            return;
        }

        navigation.navigate('Main', {
            screen: 'Home',
        });
    };

    const handleUserPress = () => {
        if (isDrawerMode) {
            navigation.navigate('Auth', {
                screen: 'Login',
            });
            return;
        }

        navigation.navigate('Login');
    };

    return (
        <View style={[styles.header, { paddingTop: insets.top }]}>
            <View style={[styles.navbar, emTelaDeAuth && theme.utils.justifyStart]}>
                { !emTelaDeAuth && (
                    <View style={styles.logo}>
                        <TouchableOpacity onPress={handleLogoPress}>
                            <Logo width={100} height={100} />
                        </TouchableOpacity>
                    </View>
                )}

                <View style={styles.menu}>
                    {!user && !loading && !emTelaDeAuth && (
                        <TouchableOpacity
                            onPress={handleUserPress}
                            accessibilityRole='button'
                            accessibilityLabel='Fazer Login'
                        >
                            <Feather name='user' size={30} color={theme.colors.dark} />
                        </TouchableOpacity>
                    )}

                    <TouchableOpacity
                        onPress={handleNavigationPress}
                        accessibilityRole='button'
                        accessibilityLabel={isDrawerMode && !emTelaDeAuth ? 'Abrir Menu' : 'Voltar'}
                    >
                        <Feather
                            name={isDrawerMode && !emTelaDeAuth ? 'menu' : 'arrow-left'}
                            size={30}
                            color={theme.colors.dark}
                        />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        backgroundColor: theme.colors.brand.cream,
        minHeight: 100,
    },

    navbar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: theme.spacing[8],
        marginTop: theme.spacing[5],
    },

    menu: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: theme.spacing[6],
    },
});
