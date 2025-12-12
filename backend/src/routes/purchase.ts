import { Router, Request, Response } from 'express';
import { queryOne, query, queryAll } from '../db/index.js';
import { authenticateToken } from './auth.js';
import { sendRelayTransaction } from '../relayer.js';
import { AuthPayload } from '../types/index.js';

const router = Router();

/**
 * POST /api/purchase
 * Create purchase order (client-side or server-relay)
 */
router.post('/purchase', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { agentId, txHash, amount } = req.body;
    const user = (req as any).user as AuthPayload;

    if (!agentId) {
      return res.status(400).json({ error: 'Agent ID required' });
    }

    const agent = await queryOne('SELECT * FROM agents WHERE id = $1', [agentId]);
    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    let finalTxHash = txHash;
    let status: 'pending' | 'confirmed' = 'pending';

    if (!txHash) {
      if (!amount) {
        return res.status(400).json({ error: 'Amount required for server-relay purchase' });
      }

      try {
        finalTxHash = await sendRelayTransaction(agentId, amount);
        console.log(`Server-relay transaction sent: ${finalTxHash}`);
      } catch (error: any) {
        console.error('Relay transaction error:', error);
        return res.status(500).json({ error: 'Failed to send relay transaction' });
      }
    }

    const result = await queryOne(
      `INSERT INTO orders (user_address, agent_id, tx_hash, status, amount, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
       RETURNING *`,
      [user.address, agentId, finalTxHash, status, amount || agent.price]
    );

    res.json({
      orderId: result.id,
      txHash: finalTxHash,
      status: result.status,
      agent: {
        id: agent.id,
        name: agent.name,
        price: agent.price,
      },
    });
  } catch (error: any) {
    console.error('Purchase error:', error);
    res.status(500).json({ error: 'Failed to create purchase' });
  }
});

/**
 * GET /api/orders/:id
 * Get order details
 */
router.get('/orders/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = (req as any).user as AuthPayload;

    const order = await queryOne(
      `SELECT o.*, a.name as agent_name, a.description as agent_description
       FROM orders o
       JOIN agents a ON o.agent_id = a.id
       WHERE o.id = $1 AND o.user_address = $2`,
      [id, user.address]
    );

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({
      id: order.id,
      agentId: order.agent_id,
      txHash: order.tx_hash,
      status: order.status,
      amount: order.amount,
      createdAt: order.created_at,
      updatedAt: order.updated_at,
      agent: {
        name: order.agent_name,
        description: order.agent_description,
      },
    });
  } catch (error: any) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

/**
 * GET /api/orders
 * Get all user orders
 */
router.get('/orders', authenticateToken, async (req: Request, res: Response) => {
  try {
    const user = (req as any).user as AuthPayload;

    const orders = await queryAll(
      `SELECT o.*, a.name as agent_name, a.price as agent_price
       FROM orders o
       JOIN agents a ON o.agent_id = a.id
       WHERE o.user_address = $1
       ORDER BY o.created_at DESC`,
      [user.address]
    );

    const formattedOrders = orders.map(order => ({
      id: order.id,
      agentId: order.agent_id,
      txHash: order.tx_hash,
      status: order.status,
      amount: order.amount,
      createdAt: order.created_at,
      agent: {
        name: order.agent_name,
        price: order.agent_price,
      },
    }));

    res.json(formattedOrders);
  } catch (error: any) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

export default router;
