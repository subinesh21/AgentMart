import { ethers } from 'ethers';
import dotenv from 'dotenv';

dotenv.config();

const AGENT_MARKET_ABI = [
  'function purchase(uint256 agentId) external payable',
  'event AgentPurchased(address indexed buyer, uint256 indexed agentId, uint256 amount, uint256 timestamp)',
];

/**
 * Send transaction from server-side wallet (relayer)
 * This enables gasless transactions for users
 */
export async function sendRelayTransaction(
  agentId: number,
  amount: string
): Promise<string> {
  try {
    const relayPrivateKey = process.env.RELAY_PRIVATE_KEY;
    const contractAddress = process.env.CONTRACT_ADDRESS;
    const alchemyKey = process.env.ALCHEMY_API_KEY;
    const network = process.env.NETWORK || 'sepolia';

    if (!relayPrivateKey) {
      throw new Error('RELAY_PRIVATE_KEY not configured');
    }

    if (!contractAddress) {
      throw new Error('CONTRACT_ADDRESS not configured');
    }

    if (!alchemyKey) {
      throw new Error('ALCHEMY_API_KEY not configured');
    }

    const provider = new ethers.JsonRpcProvider(
      `https:
    );

    const wallet = new ethers.Wallet(relayPrivateKey, provider);
    console.log(`Relayer address: ${wallet.address}`);

    const balance = await provider.getBalance(wallet.address);
    console.log(`Relayer balance: ${ethers.formatEther(balance)} ETH`);

    if (balance === 0n) {
      throw new Error('Relayer wallet has no funds');
    }

    const contract = new ethers.Contract(
      contractAddress,
      AGENT_MARKET_ABI,
      wallet
    );

    const value = ethers.parseEther(amount);

    console.log(`Sending relay transaction for agent ${agentId}, amount: ${amount} ETH`);
    const tx = await contract.purchase(agentId, { value });
    console.log(`Transaction sent: ${tx.hash}`);


    return tx.hash;
  } catch (error: any) {
    console.error('Relay transaction error:', error);
    throw new Error(`Failed to send relay transaction: ${error.message}`);
  }
}

/**
 * Get relayer wallet balance
 */
export async function getRelayerBalance(): Promise<string> {
  const relayPrivateKey = process.env.RELAY_PRIVATE_KEY;
  const alchemyKey = process.env.ALCHEMY_API_KEY;
  const network = process.env.NETWORK || 'sepolia';

  if (!relayPrivateKey || !alchemyKey) {
    throw new Error('Relayer not configured');
  }

  const provider = new ethers.JsonRpcProvider(
    `https:
  );

  const wallet = new ethers.Wallet(relayPrivateKey, provider);
  const balance = await provider.getBalance(wallet.address);

  return ethers.formatEther(balance);
}
