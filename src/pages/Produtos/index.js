import { useEffect, useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Feather } from '@react-native-vector-icons/feather';

import { getProducts } from '../../services/product';
import { formatPrice } from '../../utilities/formatPrice';
import { theme } from '../../theme';

import Card from '../../components/Card';

export default function Produtos({ navigation, route }) {
    const insets = useSafeAreaInsets();

    const categoryId = route.params?.categoryId;

    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState('');

    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState('');

    const normalizedSearch = search.trim().toLowerCase();
    const filteredProducts = products.filter(
        (product) =>
            (product?.name || '').toLowerCase().includes(normalizedSearch) ||
            formatPrice(product?.price || 0)
                .toLowerCase()
                .includes(normalizedSearch),
    );

    const handleProductPress = (productId) => {
        navigation.navigate('Produto', {
            productId,
        });
    };

    useEffect(() => {
        async function loadProducts() {
            try {
                setLoading(true);
                setErrorMessage('');

                const productsData = await getProducts(categoryId);

                setProducts(productsData);
            } catch (error) {
                console.error('Erro ao carregar produtos:', error);

                setProducts([]);

                setErrorMessage('Não foi possível carregar os produtos.');
            } finally {
                setLoading(false);
            }
        }

        loadProducts();
    }, [categoryId]);

    const renderListHeader = () => (
        <View style={styles.hero}>
            <Text style={styles.title}>Nossos Produtos</Text>

            <Text style={styles.subtitle}>
                {categoryId ? 'Produtos da categoria selecionada.' : 'Aproveite nossa variedade de sabores!'}
            </Text>
        </View>
    );

    const renderItemList = ({ item }) => (
        <Card
            title={item.name}
            price={item.price}
            image={item.imageUrl}
            label='Ver Produto'
            onPress={() => handleProductPress(item.id)}
            onButtonPress={() => handleProductPress(item.id)}
            showFooter={true}
        />
    );

    const renderEmptyList = () => {
        if (loading) {
            return (
                <View style={[styles.container, theme.utils.flexCenter]}>
                    <View style={[styles.feedbackSection, theme.utils.flexGrow1]}>
                        <ActivityIndicator size='large' color={theme.colors.primary} />

                        <Text style={[styles.feedbackText, { marginTop: theme.spacing[4] }]}>
                            Carregando Produtos...
                        </Text>
                    </View>
                </View>
            );
        }

        if (errorMessage) {
            return (
                <View style={[styles.container, theme.utils.flexCenter]}>
                    <View style={[styles.feedbackSection, styles.errorSection]}>
                        <Feather name='alert-circle' size={40} color={theme.colors.primary} />

                        <Text style={styles.errorTitle}>Não foi possível carregar os produtos</Text>

                        <Text style={styles.feedbackText}>{errorMessage}</Text>

                        <TouchableOpacity style={styles.btnBack} onPress={() => navigation.goBack()}>
                            <Text style={styles.btnBackText}>Voltar</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            );
        }

        return (
            <View style={styles.searchFeedback}>
                <Text style={styles.feedbackText}>
                    {normalizedSearch ? 'Nenhum produto encontrado para esta pesquisa.' : 'Nenhum produto cadastrado.'}
                </Text>
            </View>
        );
    };

    return (
        <View
            style={[
                styles.container,
                {
                    paddingBottom: insets.bottom,
                },
            ]}
        >
            <View
                style={[
                    theme.utils.flexColumn,
                    theme.utils.alignEnd,
                    {
                        gap: theme.spacing[3],
                        margin: theme.spacing[4],
                    },
                ]}
            >
                <View style={styles.searchContainer}>
                    <Feather name='search' size={20} color={theme.colors.dark} />

                    <TextInput
                        style={styles.searchInput}
                        value={search}
                        onChangeText={setSearch}
                        returnKeyType='search'
                        autoCorrect={false}
                        placeholder='Pesquisar Produto'
                        placeholderTextColor={theme.colors.muted}
                    />
                </View>
            </View>

            <FlatList
                data={filteredProducts}
                keyExtractor={(item) => String(item.id)}
                renderItem={renderItemList}
                numColumns={2}
                columnWrapperStyle={filteredProducts.length > 1 ? styles.grid : undefined}
                showsVerticalScrollIndicator={false}
                ListHeaderComponent={renderListHeader}
                ListEmptyComponent={renderEmptyList}
                contentContainerStyle={[styles.content, filteredProducts.length === 0 && theme.utils.flexGrow1]}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: theme.colors.background,
        flex: 1,
    },

    content: {
        paddingHorizontal: theme.spacing[3],
        paddingBottom: theme.spacing[6],
    },

    title: {
        color: theme.colors.title,
        fontFamily: theme.typography.fonts.story,
        fontSize: theme.typography.sizes.xl,
        fontWeight: theme.typography.weights.medium,
        marginBottom: theme.spacing[2],
    },

    subtitle: {
        color: theme.colors.title,
        fontSize: theme.typography.sizes.sm,
        fontWeight: theme.typography.weights.light,
    },

    searchContainer: {
        backgroundColor: theme.colors.light,
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing[2],
        paddingHorizontal: theme.spacing[3],
        borderWidth: 1,
        borderColor: theme.colors.muted,
        borderRadius: theme.borders.radius.md,
    },

    searchInput: {
        color: theme.colors.dark,
        flex: 1,
        fontFamily: theme.typography.fonts.story,
        fontSize: theme.typography.sizes.sm,
        minHeight: 40,
    },

    hero: {
        marginTop: theme.spacing[4],
        marginBottom: theme.spacing[8],
    },

    grid: {
        flex: 1,
        justifyContent: 'space-between',
        gap: theme.spacing[4],
        marginBottom: theme.spacing[5],
    },

    btnBack: {
        backgroundColor: theme.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        minWidth: 120,
        minHeight: 40,
        borderRadius: theme.borders.radius.md,
        marginTop: theme.spacing[4],
    },

    btnBackText: {
        color: theme.colors.light,
        fontFamily: theme.typography.fonts.story,
        fontSize: theme.typography.sizes.sm,
    },

    feedbackSection: {
        justifyContent: 'center',
        alignItems: 'center',
        minWidth: 360,
        minHeight: 180,
    },

    feedbackText: {
        color: theme.colors.muted,
        fontFamily: theme.typography.fonts.story,
        fontSize: theme.typography.sizes.sm,
        textAlign: 'center',
    },

    searchFeedback: {
        backgroundColor: theme.colors.background,
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: theme.spacing[3],
        minHeight: 140,
        padding: theme.spacing[6],
    },

    errorSection: {
        backgroundColor: theme.colors.light,
        padding: theme.spacing[8],
        borderWidth: 0.5,
        borderColor: theme.colors.muted,
        borderRadius: theme.borders.radius.md,
    },

    errorTitle: {
        color: theme.colors.title,
        fontFamily: theme.typography.fonts.story,
        fontSize: theme.typography.sizes.md,
        fontWeight: theme.typography.weights.medium,
        textAlign: 'center',
        marginTop: theme.spacing[2],
    },
});
