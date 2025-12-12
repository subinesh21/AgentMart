import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Agent {
  id: number;
  name: string;
  description: string;
  price: string;
  category: string;
  creator: string;
  imageUrl?: string;
  rating?: number;
  totalPurchases?: number;
}

export interface Order {
  id: number;
  agentId: number;
  txHash: string;
  status: 'pending' | 'confirmed' | 'failed';
  amount: string;
  createdAt: string;
  agent?: Agent;
}

interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  address: string | null;
  setAuth: (token: string, address: string) => void;
  clearAuth: () => void;
}

interface AgentState {
  agents: Agent[];
  selectedAgent: Agent | null;
  setAgents: (agents: Agent[]) => void;
  setSelectedAgent: (agent: Agent | null) => void;
}

interface OrderState {
  orders: Order[];
  addOrder: (order: Order) => void;
  updateOrder: (orderId: number, updates: Partial<Order>) => void;
  setOrders: (orders: Order[]) => void;
}

interface Store extends AuthState, AgentState, OrderState {}

export const useStore = create<Store>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      token: null,
      address: null,
      setAuth: (token, address) =>
        set({ isAuthenticated: true, token, address }),
      clearAuth: () =>
        set({ isAuthenticated: false, token: null, address: null }),

      agents: [],
      selectedAgent: null,
      setAgents: (agents) => set({ agents }),
      setSelectedAgent: (agent) => set({ selectedAgent: agent }),

      orders: [],
      addOrder: (order) =>
        set((state) => ({ orders: [...state.orders, order] })),
      updateOrder: (orderId, updates) =>
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === orderId ? { ...order, ...updates } : order
          ),
        })),
      setOrders: (orders) => set({ orders }),
    }),
    {
      name: 'agentmart-storage',
      partialize: (state) => ({
        token: state.token,
        address: state.address,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
