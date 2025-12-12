# AgentMart Deployment Guide

## Prerequisites
- Node.js 18+
- PostgreSQL 14+
- MetaMask or compatible Web3 wallet
- Alchemy account (free tier works)

## Quick Deploy (Local)

### 1. Environment Setup
```bash
cp .env.example .env
```

Edit `.env` with your values:
```env
ALCHEMY_API_KEY=your_alchemy_api_key_here
DATABASE_URL=postgresql://user:password@localhost:5432/agentmart
JWT_SECRET=your_random_secret_here
RELAY_PRIVATE_KEY=your_wallet_private_key_here
```

### 2. Database Setup
```bash
createdb agentmart

psql agentmart < scripts/migrate.sql
psql agentmart < scripts/seed_agents.sql
```

### 3. Deploy Smart Contract
```bash
cd contracts
npx hardhat node
```

In a new terminal:
```bash
cd contracts
npx hardhat run scripts/deploy.ts --network localhost
```

Copy the contract address to `.env`:
```env
CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
```

### 4. Start Application
```bash
npm run dev:start
```

This starts:
- Frontend: http://localhost:5173
- Backend: http://localhost:3001
- Event Listener: Background process

### 5. Test Purchase Flow
1. Open http://localhost:5173
2. Connect wallet (use Hardhat account #1)
3. Sign in with wallet
4. Browse agents and click "Buy Now"
5. Choose "Client-Side" purchase mode
6. Confirm transaction in MetaMask

## Production Deploy

### Frontend (Vercel)
```bash
cd frontend
npm run build
vercel deploy
```

### Backend (Railway/Render)
```bash
cd backend
npm run build
railway deploy
```

### Smart Contract (Sepolia)
```bash
cd contracts
npx hardhat run scripts/deploy.ts --network sepolia
```

Update `.env` with production values.

## Environment Variables Reference

### Root `.env`
- `ALCHEMY_API_KEY` - Get from https://alchemy.com
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Random 32+ character string
- `RELAY_PRIVATE_KEY` - Wallet private key for server-side purchases
- `CONTRACT_ADDRESS` - Deployed AgentMarket contract address

### Frontend `.env`
- `VITE_BACKEND_URL` - Backend API URL
- `VITE_CONTRACT_ADDRESS` - Same as CONTRACT_ADDRESS
- `VITE_ALCHEMY_API_KEY` - Same as ALCHEMY_API_KEY

### Backend `.env`
- All root `.env` variables
- `PORT` - API server port (default: 3001)
- `FRONTEND_URL` - CORS origin (default: http://localhost:5173)

## Troubleshooting

**Contract deployment fails**
- Ensure Hardhat node is running
- Check you have ETH in deployer account

**Database connection error**
- Verify PostgreSQL is running: `psql -U postgres`
- Check DATABASE_URL format
- Run migrations: `psql agentmart < scripts/migrate.sql`

**Frontend can't connect to backend**
- Check backend is running on port 3001
- Verify CORS settings in backend/src/index.ts
- Check VITE_BACKEND_URL in frontend/.env

**Transactions fail**
- Ensure wallet is connected to correct network (localhost/Sepolia)
- Check contract address matches deployed contract
- Verify you have sufficient ETH for gas

## Next Steps
- Deploy The Graph subgraph: `cd subgraph && graph deploy`
- Set up monitoring with Sentry
- Configure CI/CD with GitHub Actions
- Add production database backups
