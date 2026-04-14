import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'https://dummyjson.com',
  timeout: 10000,
});

const normalizeProduct = item => ({
  id: item.id,
  title: item.title,
  price: item.price,
  description: item.description,
  category: item.category,
  image: item.thumbnail || (item.images && item.images[0]) || '',
  rating: item.rating,
  stock: item.stock,
  brand: item.brand,
});

export const fetchProducts = async ({ limit, skip }) => {
  const response = await apiClient.get('/products', {
    params: { limit, skip },
  });

  return {
    items: response.data.products.map(normalizeProduct),
    total: response.data.total,
  };
};

export const fetchProductById = async productId => {
  const response = await apiClient.get(`/products/${productId}`);
  return normalizeProduct(response.data);
};
