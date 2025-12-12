# AgentMart Quick Start Guide

## Prerequisites Checklist

- [ ] Node.js >= 18 installed
- [ ] PostgreSQL >= 14 installed and running
- [ ] MetaMask browser extension installed
- [ ] Alchemy account created (free tier: https://www.alchemy.com/)
- [ ] Git installed

## Quick Setup (5 minutes)

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd AgentMart
npm run install:all
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and set:

```env
ALCHEMY_API_KEY=your_alchemy_key_here
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/agentmart
JWT_SECRET=your_random_secret_here
RELAY_PRIVATE_KEY=0x... # Generate new wallet for relayer
```

**Generate JWT Secret:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Generate Relayer Wallet:**
```bash
cd contracts
npx hardhat console
> ethers.Wallet.createRandom().privateKey
```

### 3. Database Setup

```bash
# Create database
createdb agentmart

# Run migrations
npm run migrate:db

# Seed sample agents
npm run seed:db
```

### 4. Deploy Smart Contract

#### Option A: Local Development (Recommended for testing)

```bash
# Terminal 1: Start Hardhat node
cd contracts
npx hardhat node

# Terminal 2: Deploy contract
npx hardhat run scripts/deploy.ts --network localhost
```

#### Option B: Sepolia Testnet

```bash
cd contracts
npx hardhat run scripts/deploy.ts --network sepolia
```

**Copy the deployed contract address to `.env`:**
```env
CONTRACT_ADDRESS=0x...
```

### 5. Update Frontend Config

```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env`:
```env
VITE_ALCHEMY_API_KEY=your_alchemy_key
VITE_CONTRACT_ADDRESS=0x... # From step 4
VITE_NETWORK=sepolia # or localhost
VITE_API_URL=http://localhost:3001
VITE_SOCKET_URL=http://localhost:3002
VITE_WALLETCONNECT_PROJECT_ID=your_walletconnect_id # Get from cloud.walletconnect.com
```

### 6. Start Development Servers

```bash
# From root directory
npm run dev:start
```

This starts:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001
- Event Listener: Real-time blockchain monitoring

## Testing the Application

### 1. Connect Wallet

1. Open http://localhost:5173
2. Click "Connect Wallet"
3. Connect MetaMask (make sure you're on Sepolia network)
4. Click "Sign In" to authenticate

### 2. Get Test ETH (Sepolia only)

- Sepolia Faucet: https://sepoliafaucet.com/
- Alchemy Faucet: https://sepoliafaucet.com/
- Infura Faucet: https://www.infura.io/faucet/sepolia

### 3. Browse and Purchase

1. Browse the agent marketplace
2. Click on an agent to view details
3. Click "Buy Agent"
4. Choose purchase method:
   - **Pay with My Wallet**: You sign transaction (need Sepolia ETH)
   - **Sponsored Transaction**: Server pays gas (need funded relayer wallet)
5. Confirm transaction in MetaMask
6. Watch transaction on Etherscan
7. See real-time order confirmation

## Common Issues & Solutions

### Database Connection Error

```bash
# Check PostgreSQL is running
pg_isready

# Restart PostgreSQL
brew services restart postgresql # macOS
sudo systemctl restart postgresql # Linux
```

### Contract Deployment Fails

```bash
# Check deployer wallet has ETH
# For Sepolia: Get test ETH from faucet
# For localhost: Hardhat provides funded accounts

# Check Alchemy API key is correct
curl https://eth-sepolia.g.alchemy.com/v2/$ALCHEMY_API_KEY -X POST -H "Content-Type: application/json" -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}'
```

### Frontend Can't Connect to Wallet

1. Install MetaMask: https://metamask.io/
2. Switch to correct network (Sepolia or localhost:8545)
3. Check browser console for errors
4. Refresh page and try again

### Listener Not Receiving Events

```bash
# Check contract address in .env is correct
# Check Alchemy WebSocket is enabled (included in free tier)
# Verify events are being emitted (check Etherscan)

# Test listener manually
cd backend
npm run listener
```

### Port Already in Use

```bash
# Kill process on port 3001 (backend)
lsof -ti:3001 | xargs kill -9

# Kill process on port 5173 (frontend)
lsof -ti:5173 | xargs kill -9
```

## Development Workflow

### Adding a New Agent

```sql
-- Connect to database
psql agentmart

-- Insert new agent
INSERT INTO agents (name, description, price, category, creator)
VALUES (
    'My New Agent',
    'Description here',
    0.001,
    'Development',
    '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0'
);

-- Register on-chain (from Hardhat console)
const agentMarket = await ethers.getContractAt("AgentMarket", "CONTRACT_ADDRESS");
await agentMarket.registerAgent(AGENT_ID, ethers.parseEther("0.001"));
```

### Running Tests

```bash
# Smart contract tests
cd contracts
npm test

# Gas usage analysis
npm run test:gas

# Backend tests (TODO)
cd backend
npm test
```

### Deploying to Production

See [README.md](README.md) deployment section for production deployment guides.

## Next Steps

- [ ] Integrate actual OpenAI API for agent execution
- [ ] Deploy subgraph to The Graph Studio
- [ ] Add agent rating/review system
- [ ] Implement agent execution history
- [ ] Add admin dashboard
- [ ] Set up CI/CD pipeline
- [ ] Get smart contract audited
- [ ] Deploy to mainnet

## Resources

- [Hardhat Documentation](https://hardhat.org/docs)
- [ethers.js Documentation](https://docs.ethers.org/)
- [wagmi Documentation](https://wagmi.sh/)
- [The Graph Documentation](https://thegraph.com/docs/)
- [React Documentation](https://react.dev/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

## Support

- GitHub Issues: [Report bugs or request features]
- Discord: [Community chat]
- Documentation: [Full docs]

---

**Happy Building! 🚀**
