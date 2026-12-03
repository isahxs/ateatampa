import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TextInput, ScrollView, TouchableOpacity, Animated } from 'react-native';
import { Feather } from '@react-native-vector-icons/feather';
import { useNavigation } from '@react-navigation/native';

import { onAuthStateChanged } from 'firebase/auth';
import { collection, onSnapshot, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '../../services/firebase';

import { theme } from '../../theme';
import Page from '../../components/Page';

const STATUS = ['Aguardando pagamento', 'Em preparo', 'Entregue', 'Cancelado'];

function normalizarStatus(status) {
  if (typeof status === 'boolean') return status ? 'Entregue' : 'Em preparo';

  const texto = String(status || '').toLowerCase().trim();
  if (!texto) return 'Aguardando pagamento';

  const igual = STATUS.find((s) => s.toLowerCase() === texto);
  if (igual) return igual;

  if (texto.includes('aguard')) return 'Aguardando pagamento';
  return String(status);
}

function lerItens(pedido) {
  const lista = Array.isArray(pedido.itens)
    ? pedido.itens
    : pedido.itens
      ? [pedido.itens]
      : [pedido];
  
  return lista.map((i) => {
    const quantidade = Number(i.quantidade || 1);
    const precoUnitario = Number(i.precoUnitario ?? i.price ?? 0);
    const subtotal = Number(i.subtotal ?? precoUnitario * quantidade);

    return { nome: i.nome || 'Sem produto', quantidade, precoUnitario, subtotal };
  });
}

const getInfoStatus = (status) => {
  const s = normalizarStatus(status);
  if (s === 'Entregue') return { cor: '#2E7D32', piscar: false };
  if (s === 'Cancelado') return { cor: '#C62828', piscar: false };
  if (s === 'Aguardando pagamento') return { cor: '#EF6C00', piscar: true };
  return { cor: '#EAD008', piscar: true }; // Em preparo
};

function StatusDot({ cor, piscar }) {
  const opacidade = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (piscar) {
      const animacao = Animated.loop(
        Animated.sequence([
          Animated.timing(opacidade, {
            toValue: 0.2,
            duration: 700,
            useNativeDriver: true,
          }),
          Animated.timing(opacidade, {
            toValue: 1,
            duration: 700,
            useNativeDriver: true,
          }),
        ])
      );
      animacao.start();

      return () => animacao.stop();
    } else {
      opacidade.setValue(1);
    }
  }, [piscar, opacidade]);

  return (
    <Animated.View style={[styles.dot, { backgroundColor: cor, opacity: opacidade }]} />
  );
}

export default function Pedidos() {
  const navigation = useNavigation();
  const [pesquisa, setPesquisa] = useState('');
  const [pedidos, setPedidos] = useState([]);
  const [usuarioLogado, setUsuarioLogado] = useState(null);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUsuarioLogado(user);
      } else {
        setUsuarioLogado(null);
        setPedidos([]);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!usuarioLogado) {
      setPedidos([]);
      return;
    }

    let unsubscribePedidos = null;

    const carregarPedidosDoCliente = async () => {
      try {
        let idClienteNoBanco = usuarioLogado.uid;

        if (usuarioLogado.email) {
          const clientesRef = collection(db, "usuarios");
          const qCliente = query(clientesRef, where("email", "==", usuarioLogado.email));
          const clienteSnap = await getDocs(qCliente);

          if (!clienteSnap.empty) {
            idClienteNoBanco = clienteSnap.docs[0].id;
          }
        }

        const ids = [...new Set([usuarioLogado.uid, idClienteNoBanco])];
        const q = query(collection(db, "pedidos"), where("usuarioId", "in", ids));

        unsubscribePedidos = onSnapshot(
          q,
          (snapshot) => {
            setPedidos(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
          },
          (error) => console.log("Erro ao ler pedidos:", error)
        )
      } catch (error) {
        console.log("Erro ao buscar pedidos do cliente:", error);
      }
    };

    carregarPedidosDoCliente();

    return () => {
      if (unsubscribePedidos) {
        unsubscribePedidos();
      }
    };
  }, [usuarioLogado]);

  const pedidosFiltrados = pedidos.filter((item) => {
    const termo = pesquisa.toLowerCase();
    const codigo = (item.codigo || item.id.slice(0, 6).toUpperCase()).toLowerCase();
    const nome = lerItens(item).map((p) => p.nome).join(' ');
    const statusTexto = normalizarStatus(item.status);

    return (
      nome.toLowerCase().includes(termo) ||
      codigo.includes(termo) ||
      statusTexto.toLowerCase().includes(termo)
    );
  });

  return (
    <Page footer={false}>
      <View style={styles.boxTitle}>
        <Text style={styles.title}>Meus Pedidos</Text>
      </View>

      <View style={styles.containerBox}>
        {pedidos.length === 0 ? (
          <View style={styles.box}>
            <Feather name='shopping-cart' style={styles.icon} />
            <Text style={styles.text}>Nenhum pedido foi realizado</Text>
            <Text style={styles.subText}>Que tal dar uma olhada nos nossos produtos?</Text>

            <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Produtos')}>
              <Text style={styles.buttonText}>Ver produtos</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.boxTabela}>
            <View style={styles.searchBox}>
              <Feather name="search" size={18} color="#4A4A4A" style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder="Pesquisar pedido"
                placeholderTextColor="#888888"
                value={pesquisa}
                onChangeText={setPesquisa}
              />
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.table}>
                <View style={styles.tableHeader}>
                  <Text style={[styles.headerCell, styles.colPedido]}>Pedido</Text>
                  <Text style={[styles.headerCell, styles.colItens]}>Produto</Text>
                  <Text style={[styles.headerCell, styles.colQtd]}>Qtd</Text>
                  <Text style={[styles.headerCell, styles.colSubtotal]}>Subtotal</Text>
                  <Text style={[styles.headerCell, styles.colTotal]}>Total</Text>
                  <Text style={[styles.headerCell, styles.colStatus]}>Status</Text>
                </View>

                {pedidosFiltrados.map((item, index) => {
                  const moeda = (v) =>
                    Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

                  const codigo = item.codigo || item.id.slice(0,6).toUpperCase();

                  const { nome, quantidade, subtotal } = lerItens(item);

                  const produtos = lerItens(item);
                  
                  const totalPedido = Number(
                    item.total ?? produtos.reduce((acc, p) => acc + p.subtotal, 0)
                  );

                  const statusTexto = normalizarStatus(item.status);
                  const { cor, piscar } = getInfoStatus(item.status);

                  return (
                    <View key={item.id} style={[styles.tableRow, index % 2 === 0 ? styles.rowOdd : styles.rowEven ]}>
                      <View style={[styles.cell, styles.colPedido, styles.mesclado]}>
                        <Text style={styles.cellTexto}>#{codigo}</Text>
                      </View>

                      <View>
                        {produtos.map((p, i) => (
                          <View key={i} style={[styles.itemLinha, i > 0 && styles.itemLinhaBorda]}>
                            <Text style={[styles.cell, styles.colItens]} numberOfLines={2}>{p.nome}</Text>
                            <Text style={[styles.cell, styles.colQtd]}>{p.quantidade}</Text>
                            <Text style={[styles.cell, styles.colSubtotal]}>{moeda(p.subtotal)}</Text>
                          </View>
                        ))}
                      </View>
                     
                     <View style={[styles.cell, styles.colTotal, styles.mesclada]}>
                        <Text style={[styles.cellTexto]}>{moeda(totalPedido)}</Text>
                     </View>

                      <View style={[styles.cell, styles.colStatus, styles.statusCell]}>
                        <StatusDot cor={cor} piscar={piscar} />
                        <Text style={styles.statusText}>{statusTexto}</Text>
                      </View>
                    </View>
                  );
                })}

                {pedidosFiltrados.length === 0 && (
                  <Text style={styles.emptySearchText}>Nenhum pedido encontrado para essa busca</Text>
                )}
              </View>
            </ScrollView>

            <TouchableOpacity
              style={[styles.button, { alignSelf: 'center' }]}
              onPress={() => navigation.navigate('Produtos')}
            >
              <Text style={styles.buttonText}>Adicionar um novo produto</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  boxTitle: {
    width: '100%',
    paddingHorizontal: 40,
    alignItems: 'flex-start',
  },
  title: {
    fontSize: 24,
    fontFamily: theme.typography.fonts.story,
  },
  containerBox: {
    width: '100%',
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 40,
  },
  box: {
    width: '90%',
    paddingVertical: 40,
    paddingHorizontal: 16,
    backgroundColor: '#F2F0F1',
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: '#333333',
  },
  boxTabela: {
    width: '90%',
    paddingVertical: 20,
    paddingHorizontal: 14,
    backgroundColor: '#F2F0F1',
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: '#333333',
  },
  icon: {
    color: '#6D76A6',
    fontSize: 45,
    marginBottom: 12,
  },
  text: {
    fontFamily: theme.typography.fonts.story,
    fontSize: 30,
    textAlign: 'center',
  },
  subText: {
    fontSize: 16,
    fontFamily: theme.typography.fonts.story,
    color: '#505050',
    textAlign: 'center',
  },
  button: {
    marginTop: 25,
    borderWidth: 1,
    borderRadius: 10,
    width: 180,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#6D76A6',
  },
  buttonText: {
    fontSize: 16,
    fontFamily: theme.typography.fonts.story,
    color: '#6D76A6',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#8A436A',
    borderRadius: 20,
    paddingHorizontal: 12,
    height: 38,
    backgroundColor: '#FFFFFF',
    marginBottom: 16,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: theme.typography.fonts.story,
    fontSize: 14,
    color: '#333333',
  },
  table: {
    borderWidth: 1,
    borderColor: '#AAAAAA',
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    minWidth: 570,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#E5E5E5',
    borderBottomWidth: 1,
    borderColor: '#AAAAAA',
  },
  headerCell: {
    paddingVertical: 10,
    paddingHorizontal: 6,
    fontFamily: theme.typography.fonts.story,
    fontSize: 15,
    color: '#111111',
    borderRightWidth: 1,
    borderColor: '#AAAAAA',
    textAlign: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: '#AAAAAA',
    alignItems: 'stretch'
  },
  rowEven: {
    backgroundColor: '#DCDCDC',
  },
  rowOdd: {
    backgroundColor: '#EAEAEA',
  },
  mesclada: {
    justifyContent: 'center',
    alignItems: 'center'
  },
  cellTexto: {
    fontFamily: theme.typography.fonts.story,
    fontSize: 13,
    color: '#111111',
    textAlign: 'center'
  },
  itemLinha: {
    flexDirection: 'row'
  },
  itemLinhaBorda: {
    borderTopWidth: 1,
    borderColor: '#AAAAAA'
  },
  cell: {
    paddingVertical: 10,
    paddingHorizontal: 6,
    fontFamily: theme.typography.fonts.story,
    fontSize: 13,
    color: '#111111',
    borderRightWidth: 1,
    borderColor: '#AAAAAA',
    textAlign: 'center',
    justifyContent: 'center',
  },
  colPedido: { width: 70 },
  colItens: { width: 140 },
  colQtd: { width: 55 },
  colSubtotal: { width: 90 },
  colTotal: { width: 90 },
  colStatus: { width: 170, borderRightWidth: 0 },
  statusCell: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontFamily: theme.typography.fonts.story,
    fontSize: 12,
    color: '#222222',
  },
  emptySearchText: {
    textAlign: 'center',
    paddingVertical: 16,
    fontFamily: theme.typography.fonts.story,
    color: '#666666',
  },
});