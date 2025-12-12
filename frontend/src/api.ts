import axios, { AxiosInstance } from 'axios';
import { useStore } from './state/useStore';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = useStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const auth = {
  getSignMessage: async (address: string) => {
    const response = await api.post('/api/auth/sign-message', { address });
    return response.data;
  },

  verify: async (address: string, signature: string) => {
    const response = await api.post('/api/auth/verify', { address, signature });
    return response.data;
  },
};

export const agents = {
  getAll: async () => {
    const response = await api.get('/api/agents');
    return response.data;
  },

  getById: async (id: number) => {
    const response = await api.get(`/api/agents/${id}`);
    return response.data;
  },
};

export const purchases = {
  create: async (agentId: number, txHash?: string, amount?: string) => {
    const response = await api.post('/api/purchase', {
      agentId,
      txHash,
      amount,
    });
    return response.data;
  },

  getOrder: async (orderId: number) => {
    const response = await api.get(`/api/orders/${orderId}`);
    return response.data;
  },

  getUserOrders: async () => {
    const response = await api.get('/api/orders');
    return response.data;
  },
};

export const graphql = {
  query: async (query: string, variables?: Record<string, any>) => {
    const graphUrl = import.meta.env.VITE_GRAPH_NODE_URL;
    if (!graphUrl) {
      console.warn('Graph URL not configured');
      return null;
    }

    const response = await axios.post(graphUrl, {
      query,
      variables,
    });
    return response.data;
  },

  getPurchases: async () => {
    const query = `
      query GetPurchases {
        agentPurchases(first: 100, orderBy: timestamp, orderDirection: desc) {
          id
          buyer
          agentId
          amount
          timestamp
        }
      }
    `;
    return graphql.query(query);
  },

  getPurchasesByBuyer: async (buyer: string) => {
    const query = `
      query GetPurchasesByBuyer($buyer: String!) {
        agentPurchases(where: { buyer: $buyer }, orderBy: timestamp, orderDirection: desc) {
          id
          buyer
          agentId
          amount
          timestamp
        }
      }
    `;
    return graphql.query(query, { buyer: buyer.toLowerCase() });
  },
};

export default api;
