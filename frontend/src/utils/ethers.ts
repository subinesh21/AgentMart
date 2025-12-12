import { ethers } from 'ethers';

export const AGENT_MARKET_ABI = [
  "event AgentPurchased(address indexed buyer, uint256 indexed agentId, uint256 amount, uint256 timestamp)",
  "function purchase(uint256 agentId) external payable",
  "function getAgentPrice(uint256 agentId) external view returns (uint256)",
];

export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '';
export const NETWORK = import.meta.env.VITE_NETWORK || 'sepolia';

/**
 * Get ethers provider connected to Alchemy
 */
export function getProvider(): ethers.JsonRpcProvider {
  const alchemyKey = import.meta.env.VITE_ALCHEMY_API_KEY;
  const rpcUrl = `https://eth-${NETWORK}.g.alchemy.com/v2/${alchemyKey}`;
  return new ethers.JsonRpcProvider(rpcUrl);
}

/**
 * Get contract instance (read-only)
 */
export function getContract(): ethers.Contract {
  const provider = getProvider();
  return new ethers.Contract(CONTRACT_ADDRESS, AGENT_MARKET_ABI, provider);
}

/**
 * Get contract instance with signer (for transactions)
 */
export function getContractWithSigner(signer: ethers.Signer): ethers.Contract {
  return new ethers.Contract(CONTRACT_ADDRESS, AGENT_MARKET_ABI, signer);
}

/**
 * Format ETH amount for display
 */
export function formatEth(wei: bigint | string): string {
  return ethers.formatEther(wei);
}

/**
 * Parse ETH amount to wei
 */
export function parseEth(eth: string): bigint {
  return ethers.parseEther(eth);
}

/**
 * Shorten address for display
 */
export function shortenAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

/**
 * Get Etherscan URL for transaction
 */
export function getEtherscanUrl(txHash: string): string {
  const baseUrl = NETWORK === 'mainnet' 
    ? 'https://etherscan.io'
    : `https://${NETWORK}.etherscan.io`;
  return `${baseUrl}/tx/${txHash}`;
}
