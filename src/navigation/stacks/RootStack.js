import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';

import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAuth } from '../../hooks/useAuth';
import { theme } from '../../theme';

import AuthStack from './AuthStack';
import MainDrawer from '../drawers/MainDrawer';

import Header from '../../components/Header';

import Produto from '../../pages/Produto';

const Stack = createNativeStackNavigator();

export default function RootStack() {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <View style={[styles.container, theme.utils.flexCenter]}>
                <ActivityIndicator size='large' color={theme.colors.primary} />

                <Text style={styles.loading}>Carregando...</Text>
            </View>
        );
    }

    return (
        <Stack.Navigator
            initialRouteName='Main'
            screenOptions={{
                headerShown: false,
            }}
        >
            {!user && <Stack.Screen name='Auth' component={AuthStack} />}

            <Stack.Screen name='Main' component={MainDrawer} />

            <Stack.Screen
                name='Produto'
                component={Produto}
                options={{
                    headerShown: true,
                    header: (props) => <Header {...props} navigationMode='stack' />,
                }}
            />
        </Stack.Navigator>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: theme.colors.background,
        flex: 1,
        gap: theme.spacing[3],
    },

    loading: {
        color: theme.colors.muted,
        fontSize: theme.typography.sizes.sm,
    },
});
