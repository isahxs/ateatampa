import { StyleSheet, View, ScrollView, Text, Image } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { theme } from '../../theme';

import Footer from '../../components/Footer';

import aboutBackground from '../../assets/about-background.jpg';

export default function Sobre() {
    const insets = useSafeAreaInsets();

    return (
        <ScrollView
            style={[
                styles.container,
                {
                    paddingTop: insets.top,
                },
            ]}
            showsVerticalScrollIndicator={false}
        >
            <View style={styles.about}>
                <View style={styles.section}>
                    <Text style={styles.title}>Conheça Nossa História</Text>
                </View>

                <View style={styles.section}>
                    <Text style={styles.text}>
                        Meu nome é Gabriella e a minha história, assim como a do Até a Tampa, nasceu um dos momentos
                        mais desafiadores da minha vida. Durante a minha gestação de gêmeos, um erro médico tirou de nós
                        um dos nossos bebês. O nosso pequeno guerreiro que permaneceu conosco veio ao mundo com
                        microcefalia, hidrocefalia e paralisia cerebral — e, desde então, nossa jornada se tornou um
                        caminho de superação, fé e amor incondicional.
                    </Text>
                </View>

                <View style={styles.section}>
                    <Text style={styles.text}>
                        Em meio a tantas mudanças e emoções intensas, meu marido e incentivou a encontrar algo que me
                        trouxesse leveza, propósito e também ajudasse na renda da nossa família. Foi assim que surgiu a
                        ideia dos bolos de pote. Eu escolhi não transformar nossa história na minha história, e sim na
                        nossa. Porque tudo que construímos até aqui nasce da força da nossa família.
                    </Text>
                </View>

                <View style={[styles.section, styles.imgSection]}>
                    <Image
                        style={[
                            styles.image,
                            {
                                width: '100%',
                            },
                        ]}
                        source={aboutBackground}
                        resizeMode='cover'
                    />
                </View>

                <View style={styles.section}>
                    <Text style={styles.text}>
                        Meu compromisso é que, ao provar nossos bolos, você sinta exatamente isso, a doçura de algo
                        feito com o coração e a certeza de que cada potinho é preparado com todo o carinho que nossa
                        história merece e que você também merece receber.
                    </Text>
                </View>
            </View>

            <Footer />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: theme.colors.background,
        flex: 1,
    },

    about: {
        padding: theme.spacing[4],
        alignItems: 'center',
    },

    section: {
        backgroundColor: theme.colors.brand.gold,
        width: '100%',
        padding: theme.spacing[4],
        borderRadius: theme.borders.radius.sm,
        marginVertical: theme.spacing[4],
    },

    title: {
        color: theme.colors.brand.navy,
        fontFamily: theme.typography.fonts.story,
        fontSize: theme.typography.sizes.lg,
        textAlign: 'center',
    },

    text: {
        color: theme.colors.brand.navy,
        fontFamily: theme.typography.fonts.noto,
        fontSize: theme.typography.sizes.sm,
    },

    imgSection: {
        justifyContent: 'center',
        alignItems: 'center',
        padding: theme.spacing[0],
    },

    image: {
        height: 70,
        borderRadius: theme.borders.radius.sm,
    },
});
