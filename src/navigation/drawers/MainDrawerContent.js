import {
    DrawerContentScrollView,
    DrawerItem,
    DrawerItemList
} from '@react-navigation/drawer';

import { Feather } from '@react-native-vector-icons/feather';

import { logoutCliente } from '../../services/authService';
import { useAuth } from '../../hooks/useAuth';

import {
    showConfirmation,
    showError
} from '../../utilities/alerts';

export default function MainDrawerContent(props) {
    const { navigation } = props;

    const { user } = useAuth();

    const navigateToAuth = (screen) => {
        navigation.closeDrawer();
        navigation.navigate('Auth', {
            screen,
        });
    };

    const handleLogout = () => {
        navigation.closeDrawer();

        showConfirmation('Aviso', 'Tem certeza que deseja sair da sua conta?', 'Sair', async () => {
            try {
                await logoutCliente();
            } catch (error) {
                console.error('Erro ao realizar logout:', error);

                showError('Não foi possível realizar o logout.');
            }
        });
    };

    return (
        <DrawerContentScrollView {...props}>
            <DrawerItemList {...props} />

            {!user ? (
                <>
                    <DrawerItem
                        label='Login'
                        onPress={() => navigateToAuth('Login')}
                        icon={({ color, size }) => <Feather name='log-in' size={size} color={color} />}
                    />

                    <DrawerItem
                        label='Cadastrar'
                        onPress={() => navigateToAuth('Cadastro')}
                        icon={({ color, size }) => <Feather name='user-plus' size={size} color={color} />}
                    />
                </>
            ) : (
                <DrawerItem
                    label='Sair'
                    onPress={handleLogout}
                    icon={({ color, size }) => <Feather name='log-out' size={size} color={color} />}
                />
            )}
        </DrawerContentScrollView>
    );
}
