# AgentMart Subgraph

This subgraph indexes events from the AgentMarket smart contract using The Graph protocol.

## Setup

### 1. Install The Graph CLI

```bash
npm install -g @graph-protocol/graph-cli
```

### 2. Update Configuration

After deploying your contract, update `subgraph.yaml`:

```yaml
source:
  address: "YOUR_CONTRACT_ADDRESS"
  startBlock: YOUR_DEPLOYMENT_BLOCK
```

### 3. Copy Contract ABI

```bash
cp ../contracts/abi/AgentMarket.json ./abis/
```

### 4. Generate Code

```bash
npm run codegen
```

### 5. Build Subgraph

```bash
npm run build
```

### 6. Deploy to The Graph Studio

1. Create a subgraph at [https://thegraph.com/studio/](https://thegraph.com/studio/)
2. Get your deploy key
3. Authenticate:

```bash
graph auth --studio YOUR_DEPLOY_KEY
```

4. Deploy:

```bash
npm run deploy
```

## Example Queries

### Get all purchases

```graphql
{
  agentPurchases(first: 10, orderBy: timestamp, orderDirection: desc) {
    id
    buyer
    agentId
    amount
    timestamp
    transactionHash
  }
}
```

### Get purchases by buyer

```graphql
{
  agentPurchases(where: { buyer: "0x..." }) {
    id
    agentId
    amount
    timestamp
  }
}
```

### Get agent statistics

```graphql
{
  agentStats(first: 10, orderBy: totalRevenue, orderDirection: desc) {
    agentId
    totalPurchases
    totalRevenue
    uniqueBuyers
  }
}
```

### Get buyer statistics

```graphql
{
  buyerStats(where: { buyer: "0x..." }) {
    buyer
    totalPurchases
    totalSpent
    agentsPurchased
  }
}
```

### Get global statistics

```graphql
{
  globalStats(id: "global") {
    totalPurchases
    totalRevenue
    uniqueBuyers
    uniqueAgents
  }
}
```

## Local Development

To run a local Graph Node:

```bash
# Clone Graph Node repo
git clone https://github.com/graphprotocol/graph-node.git

# Start services (Postgres, IPFS, Graph Node)
cd graph-node/docker
docker-compose up
```

Then deploy locally:

```bash
npm run create-local
npm run deploy-local
```
