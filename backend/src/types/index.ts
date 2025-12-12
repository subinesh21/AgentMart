export interface Agent {
  id: number;
  name: string;
  description: string;
  price: string;
  category: string;
  creator: string;
  image_url?: string;
  rating?: number;
  total_purchases?: number;
  created_at: Date;
  updated_at: Date;
}

export interface Order {
  id: number;
  user_address: string;
  agent_id: number;
  tx_hash: string;
  status: 'pending' | 'confirmed' | 'failed';
  amount: string;
  created_at: Date;
  updated_at: Date;
}

export interface AuthPayload {
  address: string;
  iat?: number;
  exp?: number;
}
