import { Router, Request, Response } from 'express';
import { queryAll, queryOne } from '../db/index.js';

const router = Router();

/**
 * GET /api/agents
 * Get all agents
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const agents = await queryAll(`
      SELECT 
        a.*,
        COALESCE(AVG(r.rating), 0) as rating,
        COUNT(DISTINCT o.id) as total_purchases
      FROM agents a
      LEFT JOIN reviews r ON a.id = r.agent_id
      LEFT JOIN orders o ON a.id = o.agent_id AND o.status = 'confirmed'
      GROUP BY a.id
      ORDER BY a.created_at DESC
    `);

    const formattedAgents = agents.map(agent => ({
      id: agent.id,
      name: agent.name,
      description: agent.description,
      price: agent.price,
      category: agent.category,
      creator: agent.creator,
      imageUrl: agent.image_url,
      rating: parseFloat(agent.rating) || null,
      totalPurchases: parseInt(agent.total_purchases) || 0,
    }));

    res.json(formattedAgents);
  } catch (error: any) {
    console.error('Get agents error:', error);
    res.status(500).json({ error: 'Failed to fetch agents' });
  }
});

/**
 * GET /api/agents/:id
 * Get agent by ID
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const agent = await queryOne(`
      SELECT 
        a.*,
        COALESCE(AVG(r.rating), 0) as rating,
        COUNT(DISTINCT o.id) as total_purchases
      FROM agents a
      LEFT JOIN reviews r ON a.id = r.agent_id
      LEFT JOIN orders o ON a.id = o.agent_id AND o.status = 'confirmed'
      WHERE a.id = $1
      GROUP BY a.id
    `, [id]);

    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    const formattedAgent = {
      id: agent.id,
      name: agent.name,
      description: agent.description,
      price: agent.price,
      category: agent.category,
      creator: agent.creator,
      imageUrl: agent.image_url,
      rating: parseFloat(agent.rating) || null,
      totalPurchases: parseInt(agent.total_purchases) || 0,
    };

    res.json(formattedAgent);
  } catch (error: any) {
    console.error('Get agent error:', error);
    res.status(500).json({ error: 'Failed to fetch agent' });
  }
});

export default router;
