import { BigInt, Bytes } from '@graphprotocol/graph-ts';
import {
  AgentPurchased as AgentPurchasedEvent,
  AgentPriceUpdated as AgentPriceUpdatedEvent,
} from '../generated/AgentMarket/AgentMarket';
import {
  AgentPurchase,
  AgentStats,
  BuyerStats,
  GlobalStats,
  PriceUpdate,
} from '../generated/schema';

/**
 * Handle AgentPurchased event
 */
export function handleAgentPurchased(event: AgentPurchasedEvent): void {
  const purchase = new AgentPurchase(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  );
  purchase.buyer = event.params.buyer;
  purchase.agentId = event.params.agentId;
  purchase.amount = event.params.amount;
  purchase.timestamp = event.params.timestamp;
  purchase.blockNumber = event.block.number;
  purchase.transactionHash = event.transaction.hash;
  purchase.save();

  updateAgentStats(
    event.params.agentId,
    event.params.buyer,
    event.params.amount,
    event.params.timestamp
  );

  updateBuyerStats(
    event.params.buyer,
    event.params.agentId,
    event.params.amount,
    event.params.timestamp
  );

  updateGlobalStats(
    event.params.buyer,
    event.params.agentId,
    event.params.amount
  );
}

/**
 * Handle AgentPriceUpdated event
 */
export function handleAgentPriceUpdated(event: AgentPriceUpdatedEvent): void {
  const priceUpdate = new PriceUpdate(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  );
  priceUpdate.agentId = event.params.agentId;
  priceUpdate.oldPrice = event.params.oldPrice;
  priceUpdate.newPrice = event.params.newPrice;
  priceUpdate.timestamp = event.block.timestamp;
  priceUpdate.blockNumber = event.block.number;
  priceUpdate.transactionHash = event.transaction.hash;
  priceUpdate.save();
}

/**
 * Update agent statistics
 */
function updateAgentStats(
  agentId: BigInt,
  buyer: Bytes,
  amount: BigInt,
  timestamp: BigInt
): void {
  const id = agentId.toString();
  let stats = AgentStats.load(id);

  if (stats == null) {
    stats = new AgentStats(id);
    stats.agentId = agentId;
    stats.totalPurchases = BigInt.fromI32(0);
    stats.totalRevenue = BigInt.fromI32(0);
    stats.uniqueBuyers = BigInt.fromI32(0);
    stats.firstPurchaseTimestamp = timestamp;
  }

  stats.totalPurchases = stats.totalPurchases.plus(BigInt.fromI32(1));
  stats.totalRevenue = stats.totalRevenue.plus(amount);
  stats.lastPurchaseTimestamp = timestamp;

  stats.uniqueBuyers = stats.totalPurchases;

  stats.save();
}

/**
 * Update buyer statistics
 */
function updateBuyerStats(
  buyer: Bytes,
  agentId: BigInt,
  amount: BigInt,
  timestamp: BigInt
): void {
  const id = buyer.toHexString();
  let stats = BuyerStats.load(id);

  if (stats == null) {
    stats = new BuyerStats(id);
    stats.buyer = buyer;
    stats.totalPurchases = BigInt.fromI32(0);
    stats.totalSpent = BigInt.fromI32(0);
    stats.agentsPurchased = [];
    stats.firstPurchaseTimestamp = timestamp;
  }

  stats.totalPurchases = stats.totalPurchases.plus(BigInt.fromI32(1));
  stats.totalSpent = stats.totalSpent.plus(amount);
  stats.lastPurchaseTimestamp = timestamp;

  const agentsPurchased = stats.agentsPurchased;
  if (!agentsPurchased.includes(agentId)) {
    agentsPurchased.push(agentId);
    stats.agentsPurchased = agentsPurchased;
  }

  stats.save();
}

/**
 * Update global statistics
 */
function updateGlobalStats(buyer: Bytes, agentId: BigInt, amount: BigInt): void {
  const id = 'global';
  let stats = GlobalStats.load(id);

  if (stats == null) {
    stats = new GlobalStats(id);
    stats.totalPurchases = BigInt.fromI32(0);
    stats.totalRevenue = BigInt.fromI32(0);
    stats.uniqueBuyers = BigInt.fromI32(0);
    stats.uniqueAgents = BigInt.fromI32(0);
  }

  stats.totalPurchases = stats.totalPurchases.plus(BigInt.fromI32(1));
  stats.totalRevenue = stats.totalRevenue.plus(amount);

  stats.uniqueBuyers = stats.totalPurchases;
  stats.uniqueAgents = stats.totalPurchases;

  stats.save();
}
