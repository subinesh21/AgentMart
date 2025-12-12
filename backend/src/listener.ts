import { ethers } from 'ethers';
import { WebSocketProvider } from 'ethers';
import dotenv from 'dotenv';
import { queryOne, query } from './db/index.js';
import { io } from './index.js';

dotenv.config();

const AGENT_MARKET_ABI = [
  'event AgentPurchased(address indexed buyer, uint256 indexed agentId, uint256 amount, uint256 timestamp)',
];

/**
 * Event listener that watches for AgentPurchased events
 * Updates database and notifies frontend via Socket.io
 */
async function startListener() {
  try {
    const contractAddress = process.env.CONTRACT_ADDRESS;
    const alchemyKey = process.env.ALCHEMY_API_KEY;
    const network = process.env.NETWORK || 'sepolia';

    if (!contractAddress) {
      console.error('❌ CONTRACT_ADDRESS not set. Skipping event listener.');
      return;
    }

    if (!alchemyKey) {
      console.error('❌ ALCHEMY_API_KEY not set. Skipping event listener.');
      return;
    }

    console.log('🎧 Starting event listener...');
    console.log(`Network: ${network}`);
    console.log(`Contract: ${contractAddress}`);

    const wsUrl = `wss:
    const provider = new WebSocketProvider(wsUrl);

    const contract = new ethers.Contract(
      contractAddress,
      AGENT_MARKET_ABI,
      provider
    );

    console.log('✅ Connected to Alchemy WebSocket');
    console.log('👂 Listening for AgentPurchased events...');

    contract.on(
      'AgentPurchased',
      async (buyer: string, agentId: bigint, amount: bigint, timestamp: bigint, event: any) => {
        try {
          console.log('\n🎉 AgentPurchased event detected!');
          console.log(`Buyer: ${buyer}`);
          console.log(`Agent ID: ${agentId.toString()}`);
          console.log(`Amount: ${ethers.formatEther(amount)} ETH`);
          console.log(`Timestamp: ${new Date(Number(timestamp) * 1000).toISOString()}`);
          console.log(`Transaction: ${event.log.transactionHash}`);

          const order = await queryOne(
            'SELECT * FROM orders WHERE tx_hash = $1',
            [event.log.transactionHash]
          );

          if (order) {
            await query(
              'UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2',
              ['confirmed', order.id]
            );

            console.log(`✅ Order ${order.id} confirmed`);

            io.emit('orderUpdate', {
              orderId: order.id,
              txHash: event.log.transactionHash,
              status: 'confirmed',
              agentId: agentId.toString(),
            });

            console.log(`📡 Emitted orderUpdate event for order ${order.id}`);
          } else {
            const result = await queryOne(
              `INSERT INTO orders (user_address, agent_id, tx_hash, status, amount, created_at, updated_at)
               VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
               RETURNING *`,
              [
                buyer.toLowerCase(),
                agentId.toString(),
                event.log.transactionHash,
                'confirmed',
                ethers.formatEther(amount),
              ]
            );

            console.log(`✅ Created new order ${result.id} from event`);

            io.emit('orderUpdate', {
              orderId: result.id,
              txHash: event.log.transactionHash,
              status: 'confirmed',
              agentId: agentId.toString(),
            });
          }


        } catch (error) {
          console.error('Error processing event:', error);
        }
      }
    );

    provider.on('error', (error) => {
      console.error('Provider error:', error);
    });

    provider.on('close', () => {
      console.log('WebSocket connection closed. Reconnecting...');
      setTimeout(startListener, 5000);
    });

  } catch (error) {
    console.error('Listener startup error:', error);
    console.log('Retrying in 10 seconds...');
    setTimeout(startListener, 10000);
  }
}

startListener();

process.on('SIGINT', () => {
  console.log('\n👋 Shutting down listener...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n👋 Shutting down listener...');
  process.exit(0);
});
