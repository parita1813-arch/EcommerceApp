import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import NetInfo from '@react-native-community/netinfo';

import StateView from '../components/StateView';
import { fetchProductById } from '../services/api';
import { loadProductDetail, saveProductDetail } from '../services/cache';
import { isNetworkOffline } from '../utils/network';

function ProductDetailScreen({ route }) {
  const { productId } = route?.params;

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isOnline, setIsOnline] = useState(true);
  const wasOfflineRef = useRef(false);

  //Main loader (cache + API + fallback)
  const loadProduct = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      // 1️ Try cache first
      const cached = await loadProductDetail(productId);
      if (cached) {
        setProduct(cached);
      }

      // 2️ If offline → stop here
      const netState = await NetInfo.fetch();
      const online = !isNetworkOffline(netState);

      setIsOnline(online);
      wasOfflineRef.current = !online;

      if (!online) {
        if (!cached) {
          setError('You are offline and no cached data is available.');
        }
        setLoading(false);
        return;
      }

      // 3️ Fetch fresh data from API
      const response = await fetchProductById(productId);

      setProduct(response);

      // 4️ Update cache
      await saveProductDetail(response);
    } catch (err) {
      const cached = await loadProductDetail(productId);

      if (cached) {
        setProduct(cached);
      } else {
        setError('Failed to load product details. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }, [productId]);

  //Initial load + NetInfo listener
  useEffect(() => {
    loadProduct();

    const unsubscribe = NetInfo.addEventListener(state => {
      const online = !isNetworkOffline(state);

      setIsOnline(online);

      // Auto retry only when transitioning offline -> online.
      if (online && wasOfflineRef.current) {
        loadProduct();
      }
      wasOfflineRef.current = !online;
    });

    return () => unsubscribe();
  }, [loadProduct]);

  // Loading UI
  if (loading) {
    return <StateView title="Loading product..." subtitle="" loading />;
  }

  // Error UI
  if (error || !product) {
    return (
      <StateView
        title="Unable to show details"
        subtitle={error || 'Something went wrong'}
        actionLabel="Try Again"
        onAction={loadProduct}
      />
    );
  }

  // Main UI
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Offline indicator */}
      {!isOnline && (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineText}>You are offline</Text>
        </View>
      )}

      <Image
        source={{ uri: product.image }}
        style={styles.image}
        resizeMode="cover"
      />

      <Text style={styles.title}>{product.title}</Text>
      <Text style={styles.price}>${product.price}</Text>

      <View style={styles.metaRow}>
        <Text style={styles.metaLabel}>Brand:</Text>
        <Text style={styles.metaValue}>{product.brand || 'N/A'}</Text>
      </View>

      <View style={styles.metaRow}>
        <Text style={styles.metaLabel}>Category:</Text>
        <Text style={styles.metaValue}>{product.category}</Text>
      </View>

      <View style={styles.metaRow}>
        <Text style={styles.metaLabel}>Rating:</Text>
        <Text style={styles.metaValue}>{product.rating || 'N/A'}</Text>
      </View>

      <View style={styles.metaRow}>
        <Text style={styles.metaLabel}>Stock:</Text>
        <Text style={styles.metaValue}>{product.stock || 0}</Text>
      </View>

      <Text style={styles.sectionTitle}>Description</Text>
      <Text style={styles.description}>{product.description}</Text>
    </ScrollView>
  );
}

export default ProductDetailScreen;

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    padding: 16,
  },
  image: {
    width: '100%',
    height: 220,
    borderRadius: 12,
    backgroundColor: '#E2E8F0',
  },
  title: {
    marginTop: 14,
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
  },
  price: {
    marginTop: 8,
    fontSize: 20,
    fontWeight: '700',
    color: '#0F766E',
  },
  metaRow: {
    flexDirection: 'row',
    marginTop: 10,
  },
  metaLabel: {
    fontWeight: '600',
    width: 90,
    color: '#1E293B',
  },
  metaValue: {
    color: '#334155',
    flex: 1,
    textTransform: 'capitalize',
  },
  sectionTitle: {
    marginTop: 18,
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  description: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 21,
    color: '#334155',
  },
  offlineBanner: {
    backgroundColor: '#F59E0B',
    padding: 8,
    borderRadius: 8,
    marginBottom: 10,
  },
  offlineText: {
    color: '#fff',
    fontWeight: '600',
    textAlign: 'center',
  },
});