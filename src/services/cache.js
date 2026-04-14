import AsyncStorage from '@react-native-async-storage/async-storage';

const PRODUCT_LIST_CACHE_KEY = 'product_list_cache';
const PRODUCT_DETAIL_PREFIX = 'product_detail_';

export const saveProductList = async products => {
  await AsyncStorage.setItem(PRODUCT_LIST_CACHE_KEY, JSON.stringify(products));
};

export const loadProductList = async () => {
  const raw = await AsyncStorage.getItem(PRODUCT_LIST_CACHE_KEY);
  return raw ? JSON.parse(raw) : [];
};

export const saveProductDetail = async product => {
  await AsyncStorage.setItem(
    `${PRODUCT_DETAIL_PREFIX}${product.id}`,
    JSON.stringify(product),
  );
};

export const loadProductDetail = async productId => {
  const raw = await AsyncStorage.getItem(`${PRODUCT_DETAIL_PREFIX}${productId}`);
  return raw ? JSON.parse(raw) : null;
};
