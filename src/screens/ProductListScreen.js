import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import ProductCard from '../components/ProductCard';
import StateView from '../components/StateView';
import { fetchProducts } from '../services/api';
import { loadProductList, saveProductList } from '../services/cache';
import { isNetworkOffline } from '../utils/network';

const PAGE_SIZE = 10;

function ProductListScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [isOffline, setIsOffline] = useState(false);

  const hasMore = products.length < total;

  // Listen to internet changes
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOffline(isNetworkOffline(state));
    });

    return () => unsubscribe();
  }, []);

  const hydrateFromCache = async () => {
    const cachedProducts = await loadProductList();

    if (cachedProducts.length > 0) {
      setProducts(cachedProducts);
      setTotal(cachedProducts.length);
    }

    return cachedProducts;
  };

  const loadInitialData = async () => {
    setLoading(true);
    setError('');

    if (isOffline) {
      const cached = await hydrateFromCache();

      if (cached.length === 0) {
        setError('You are offline and no cached products are available.');
      }

      setLoading(false);
      return;
    }

    try {
      const response = await fetchProducts({ limit: PAGE_SIZE, skip: 0 });

      setProducts(response.items);
      setTotal(response.total);
      setError('');

      await saveProductList(response.items);
    } catch (err) {
      const cached = await hydrateFromCache();

      if (cached.length === 0) {
        setError('Unable to load products right now. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, [isOffline]);

  const loadMore = async () => {
    if (loadingMore || loading || refreshing || !hasMore || isOffline) {
      return;
    }

    setLoadingMore(true);

    try {
      const response = await fetchProducts({
        limit: PAGE_SIZE,
        skip: products.length,
      });

      const merged = [...products, ...response.items];

      setProducts(merged);
      setTotal(response.total);
      setError('');

      await saveProductList(merged);
    } catch (err) {
      setError('Failed to load more products.');
    } finally {
      setLoadingMore(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadInitialData();
    setRefreshing(false);
  };

  const openDetails = item => {
    navigation.navigate('ProductDetail', { productId: item.id });
  };

  if (loading) {
    return (
      <StateView
        title="Loading products..."
        subtitle="Fetching latest products for you."
        loading
      />
    );
  }

  if (error && products.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <StateView title="Something went wrong" subtitle={error} />

        <TouchableOpacity style={styles.retryButton} onPress={loadInitialData}>
          <Text style={styles.retryText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (products.length === 0) {
    return (
      <StateView
        title="No products found"
        subtitle="Pull to refresh and try again."
      />
    );
  }

  return (
    <View style={styles.container}>
      {error && products.length > 0 && !loading && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>{error}</Text>
        </View>
      )}

      {isOffline && (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineText}>
            You are offline. Showing last cached data.
          </Text>
        </View>
      )}

      <FlatList
        data={products}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => (
          <ProductCard item={item} onPress={openDetails} />
        )}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.2}
        contentContainerStyle={styles.listContent}
        ListFooterComponent={
          loadingMore ? (
            <ActivityIndicator
              size="small"
              color="#0EA5E9"
              style={styles.footer}
            />
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  listContent: {
    paddingVertical: 8,
  },
  footer: {
    marginVertical: 20,
  },
  centerContainer: {
    flex: 1,
  },
  retryButton: {
    backgroundColor: '#0284C7',
    alignSelf: 'center',
    marginTop: 16,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  offlineBanner: {
    backgroundColor: '#FEF3C7',
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  offlineText: {
    color: '#92400E',
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '500',
  },
  errorBanner: {
    backgroundColor: '#FEE2E2',
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  errorBannerText: {
    color: '#991B1B',
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '500',
  },
});

export default ProductListScreen;
