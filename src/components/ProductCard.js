import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

const FALLBACK_IMAGE =
  'https://cdn.dummyjson.com/product-images/beauty/eyeshadow-palette-with-mirror/1.webp';

function ProductCard({ item, onPress }) {
  const [imgError, setImgError] = useState(false);
  const [loading, setLoading] = useState(true);

  const imageSource =
    !item?.image || imgError
      ? { uri: FALLBACK_IMAGE }
      : { uri: item.image };

  return (
    <Pressable style={styles.card} onPress={() => onPress?.(item)}>
      
      <View style={styles.imageWrapper}>
        {loading && <View style={styles.skeleton} />}

        <Image
          source={imageSource}
          style={styles.image}
          resizeMode="cover"
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          onError={() => {
            setImgError(true);
            setLoading(false);
          }}
        />
      </View>

      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>

        <Text style={styles.brand}>
          {item.brand || 'No brand'}
        </Text>

        <Text style={styles.price}>${item.price}</Text>

        <Text style={styles.category}>
          {item.category}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 12,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },

  imageWrapper: {
    width: 80,
    height: 80,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#F1F5F9',
  },

  image: {
    width: '100%',
    height: '100%',
  },

  skeleton: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#E2E8F0',
  },

  info: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'space-between',
  },

  title: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },

  brand: {
    color: '#64748B',
    fontSize: 13,
  },

  price: {
    color: '#0F766E',
    fontWeight: '700',
    fontSize: 16,
  },

  category: {
    fontSize: 12,
    color: '#475569',
    textTransform: 'capitalize',
  },
});

export default ProductCard;