import {
    doc,
    collection,
    getDoc,
    getDocs,
    query,
    where,
    orderBy,
    limit,
    onSnapshot,
} from 'firebase/firestore';

import { db } from './firebase';

function mapProduct(document) {
    const data = document.data();

    return {
        id: document.id,
        name: data.nome,
        description: data.descricao,
        price: data.preco,
        imageUrl: data.imagemUrl,
        status: data.status,
        categoryId: data.categoriaId,
        featured: data.destaque ?? false,
        salesCount: data.quantidadeVendida ?? 0,
        createdAt: data.criadoEm,
        updatedAt: data.alteradoEm,
    };
}

export async function getFeaturedProducts() {
    const productsQuery = query(collection(db, 'produtos'), where('destaque', '==', true), limit(6));
    const snapshot = await getDocs(productsQuery);

    return snapshot.docs.map(mapProduct);
}

export function subscribeToProducts(onSuccess, onError) {
    const productsQuery = query(collection(db, 'produtos'), orderBy('nome', 'asc'));

    return onSnapshot(
        productsQuery,
        (snapshot) => {
            const products = snapshot.docs.map(mapProduct);

            onSuccess(products);
        },
        onError,
    );
}

export async function getProducts(categoryId) {
    const productsRef = collection(db, 'produtos');
    const productsQuery = categoryId ? query(productsRef, where('categoriaId', '==', categoryId)) : productsRef;
    const snapshot = await getDocs(productsQuery);

    return snapshot.docs.map(mapProduct);
}

export async function getProductById(productId) {
    const productsRef = doc(db, 'produtos', productId);
    const snapshot = await getDoc(productsRef);

    if (!snapshot.exists()) {
        return null;
    }

    return mapProduct(snapshot);
}
