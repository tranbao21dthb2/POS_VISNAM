const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

async function handleResponse(response) {
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || 'Request failed');
  }
  return response.json();
}

export const api = {
  baseUrl: API_BASE,
  async fetchProducts() {
    const res = await fetch(`${API_BASE}/api/products`);
    return handleResponse(res);
  },
  async fetchOrders() {
    const res = await fetch(`${API_BASE}/api/orders`);
    return handleResponse(res);
  },
  async createOrder(items) {
    const res = await fetch(`${API_BASE}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items }),
    });
    return handleResponse(res);
  },
};

