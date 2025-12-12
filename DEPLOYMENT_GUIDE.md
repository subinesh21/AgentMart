# AgentMart - Complete Deployment Guide

## Overview

This guide covers deploying AgentMart to production:
- **Frontend**: Vercel (React + Vite)
- **Backend**: Railway, Render, or Fly.io (Node.js + Express)
- **Database**: PostgreSQL (managed service)
- **Smart Contract**: Ethereum Sepolia or Mainnet
- **Event Indexing**: The Graph Studio

---

## Prerequisites

1. **Accounts Required**:
   - [Vercel](https://vercel.com) - Frontend hosting
   - [Railway.app](https://railway.app) or [Render.com](https://render.com) - Backend hosting
   - [Alchemy](https://www.alchemy.com) - RPC provider (free tier includes WebSocket)
   - [The Graph Studio](https://thegraph.com/studio) - Event indexing
   - GitHub account - For repository access and CI/CD

2. **Environment Variables Needed**:
   - `ALCHEMY_API_KEY` - From Alchemy dashboard
   - `ETHERSCAN_API_KEY` - For contract verification
   - `JWT_SECRET` - Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
   - `RELAY_PRIVATE_KEY` - Private key of relayer wallet (optional)
   - `DATABASE_URL` - PostgreSQL connection string

---

## Step 1: Smart Contract Deployment

### Option A: Deploy to Sepolia Testnet (Recommended First)

```bash
# 1. Ensure your .env has Alchemy key
export ALCHEMY_API_KEY=your_alchemy_key
export ETHERSCAN_API_KEY=your_etherscan_key

# 2. Get test ETH for deployer wallet
# Via MetaMask: https://sepoliafaucet.com/ or https://www.alchemy.com/faucets/ethereum

# 3. Deploy contract
cd contracts
npx hardhat run scripts/deploy.ts --network sepolia

# 4. You'll see output like:
# ✅ AgentMarket deployed to: 0x1234567890...
# 📝 Add this to your .env file:
# CONTRACT_ADDRESS=0x1234567890...
```

### Option B: Deploy to Mainnet (After Testing)

```bash
cd contracts
npx hardhat run scripts/deploy.ts --network mainnet
```

### Verify Contract on Etherscan

```bash
npx hardhat verify --network sepolia 0x<CONTRACT_ADDRESS>
```

### Save Contract Address

Add to `.env`:
```env
CONTRACT_ADDRESS=0x1234567890abcdef1234567890abcdef12345678
NETWORK=sepolia
```

---

## Step 2: Database Setup (PostgreSQL)

### Option A: Railway.app (Recommended - Integrated)

1. Create account at [railway.app](https://railway.app)
2. Create new project
3. Add PostgreSQL plugin
4. Get connection string from PostgreSQL service variables
5. Set `DATABASE_URL` in your backend environment

### Option B: Neon.tech (Free PostgreSQL)

1. Sign up at [neon.tech](https://neon.tech)
2. Create new project
3. Copy connection string
4. Run migrations:

```bash
psql $DATABASE_URL -f scripts/migrate.sql
psql $DATABASE_URL -f scripts/seed_agents.sql
```

### Option C: AWS RDS or DigitalOcean Managed Database

Follow your provider's setup, then run migrations above.

---

## Step 3: Backend Deployment

### Option A: Railway.app (Easiest)

```bash
# 1. Install Railway CLI
npm install -g @railway/cli

# 2. Login
railway login

# 3. Link project
cd backend
railway link

# 4. Set environment variables in Railway dashboard
# - ALCHEMY_API_KEY
# - CONTRACT_ADDRESS
# - DATABASE_URL
# - JWT_SECRET
# - RELAY_PRIVATE_KEY (optional)
# - FRONTEND_URL
# - PORT=3001

# 5. Deploy
railway up

# 6. Get your backend URL
railway variables get RAILWAY_PUBLIC_DOMAIN
```

### Option B: Render.com

```bash
# 1. Push code to GitHub
git push origin main

# 2. Go to [render.com](https://render.com)

# 3. Create New > Web Service

# 4. Connect GitHub repo

# 5. Configure:
   # - Name: agentmart-backend
   # - Runtime: Node
   # - Build command: npm run build
   # - Start command: node dist/index.js
   # - Instance Type: Free (or Starter)

# 6. Set environment variables:
   # ALCHEMY_API_KEY, CONTRACT_ADDRESS, DATABASE_URL, JWT_SECRET, etc.

# 7. Deploy
```

### Option C: Fly.io

```bash
# 1. Install Fly CLI
curl -L https://fly.io/install.sh | sh

# 2. Login
flyctl auth login

# 3. Launch
cd backend
flyctl launch --name agentmart-backend

# 4. Set secrets
flyctl secrets set ALCHEMY_API_KEY=your_key
flyctl secrets set JWT_SECRET=your_secret
flyctl secrets set DATABASE_URL=your_db_url
# ... set other variables

# 5. Deploy
flyctl deploy
```

### Verify Backend is Running

```bash
# Test health endpoint
curl https://your-backend-url.railway.app/health

# Should return:
# {"status":"ok","timestamp":"2024-..."}
```

---

## Step 4: Frontend Deployment to Vercel

### Pre-deployment Checklist

```bash
# 1. Ensure you have vercel.json in root or frontend/
# 2. Update .env.production with production URLs

cd frontend
```

Create `frontend/.env.production`:
```env
VITE_ALCHEMY_API_KEY=your_alchemy_key
VITE_CONTRACT_ADDRESS=0x... # From Step 1
VITE_NETWORK=sepolia # or mainnet
VITE_API_URL=https://your-backend-url.railway.app # From Step 3
VITE_SOCKET_URL=https://your-backend-url.railway.app # Same as API URL
VITE_WALLETCONNECT_PROJECT_ID=your_walletconnect_id
```

### Deploy to Vercel

**Method 1: Vercel CLI**

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Deploy from root
vercel --prod

# 3. Set environment variables when prompted
# Or configure in Vercel dashboard
```

**Method 2: GitHub Integration (Recommended)**

```bash
# 1. Push to GitHub
git add .
git commit -m "Ready for production deployment"
git push origin main

# 2. Go to [vercel.com](https://vercel.com)

# 3. Click "Import Project"

# 4. Select your GitHub repository

# 5. Configure:
   # - Framework: Vite
   # - Build command: npm run build
   # - Output directory: frontend/dist
   # - Install command: npm run install:all

# 6. Add Environment Variables:
   # VITE_ALCHEMY_API_KEY
   # VITE_CONTRACT_ADDRESS
   # VITE_NETWORK
   # VITE_API_URL
   # VITE_SOCKET_URL
   # VITE_WALLETCONNECT_PROJECT_ID

# 7. Deploy!
```

### Verify Frontend is Running

1. Visit your Vercel domain (e.g., `agentmart.vercel.app`)
2. Check that it loads without errors
3. Test wallet connection
4. Test agent listing

---

## Step 5: The Graph Subgraph Deployment (Optional)

This enables advanced analytics via GraphQL.

```bash
# 1. Authenticate with The Graph
graph auth --studio your_deploy_key

# 2. Generate types
cd subgraph
npm run codegen

# 3. Build subgraph
npm run build

# 4. Deploy
npm run deploy
# Or manually:
graph deploy --studio agentmart
```

---

## Step 6: Event Listener Deployment

The event listener can run as:

### Option A: Same Railway Instance (Backend)

```bash
# In your Railway backend, add service to run both:
# Start commands:
# npm run dev:backend &
# npm run dev:listener &
```

### Option B: Separate Service

```bash
# Create new Railway service just for listener
railway link
cd backend
railway run npm run listener
```

---

## Environment Variables Summary

### Root `.env` (for deployments)
```env
# Blockchain
ALCHEMY_API_KEY=your_alchemy_key
NETWORK=sepolia
CONTRACT_ADDRESS=0x...
ETHERSCAN_API_KEY=your_etherscan_key

# Backend
PORT=3001
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@host:5432/agentmart
JWT_SECRET=your_random_secret
RELAY_PRIVATE_KEY=0x... # Optional
SOCKET_PORT=3002

# Frontend (in frontend/.env.production)
VITE_ALCHEMY_API_KEY=same_as_above
VITE_CONTRACT_ADDRESS=same_as_above
VITE_NETWORK=sepolia
VITE_API_URL=https://your-backend-url
VITE_SOCKET_URL=https://your-backend-url
VITE_WALLETCONNECT_PROJECT_ID=your_project_id

# Frontend CORS
FRONTEND_URL=https://your-frontend-url

# Optional
OPENAI_API_KEY=sk-... # For real agent execution
GRAPH_NODE_URL=https://api.studio.thegraph.com/query/...
```

---

## Troubleshooting

### Backend won't start

```bash
# Check logs
railway logs
# or
fly logs

# Check database connection
psql $DATABASE_URL -c "SELECT 1"

# Verify contract address is set
echo $CONTRACT_ADDRESS
```

### Frontend shows blank page

1. Check browser console for errors
2. Verify `VITE_API_URL` is correct
3. Check CORS headers from backend
4. Verify Alchemy API key is valid

### Event listener not receiving events

1. Verify `CONTRACT_ADDRESS` is correct
2. Verify `ALCHEMY_API_KEY` supports WebSocket
3. Check that contract is deployed on correct network
4. Verify events are being emitted (check Etherscan)

### Wallet connection fails

1. Ensure MetaMask is installed
2. Check correct network is selected
3. Verify `VITE_CONTRACT_ADDRESS` is on same network
4. Check `VITE_WALLETCONNECT_PROJECT_ID` is valid

### Database migration fails

```bash
# Check existing tables
psql $DATABASE_URL -c "\dt"

# Manually run migrations
psql $DATABASE_URL -f scripts/migrate.sql

# Seed data
psql $DATABASE_URL -f scripts/seed_agents.sql
```

---

## Post-Deployment Testing

### 1. Health Checks

```bash
# Backend health
curl https://your-backend-url/health

# Frontend loads
curl https://your-frontend-url
```

### 2. Functional Testing

- [ ] Connect wallet
- [ ] Sign in with wallet signature
- [ ] Browse agents
- [ ] Purchase agent (client-side)
- [ ] See transaction confirmation
- [ ] View in Etherscan

### 3. Performance Monitoring

- Monitor Vercel analytics dashboard
- Check Railway/Render resource usage
- Monitor database connections
- Check WebSocket connection stability

---

## Scaling & Optimization

### Database
- Enable connection pooling (PgBouncer)
- Add read replicas for analytics
- Monitor slow queries

### Backend
- Enable caching (Redis)
- Implement rate limiting by user
- Use CDN for static assets

### Frontend
- Enable image optimization
- Implement code splitting
- Cache API responses

---

## Security Checklist

- [ ] Never commit `.env` files
- [ ] Use separate keys for testnet and mainnet
- [ ] Rotate JWT secrets regularly
- [ ] Use HTTPS everywhere
- [ ] Enable CORS appropriately
- [ ] Validate all user inputs
- [ ] Monitor for suspicious activity
- [ ] Keep dependencies updated
- [ ] Get smart contract audited before mainnet

---

## Maintenance

### Regular Tasks
- Monitor application logs
- Check database size/performance
- Update dependencies
- Backup database regularly
- Monitor smart contract events
- Review transaction history

### Updates
```bash
# Update Node dependencies
npm update

# Update smart contract (requires new deployment)
cd contracts
npm run deploy:sepolia

# Update subgraph
cd subgraph
npm run deploy
```

---

## CI/CD Pipeline (Optional)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2

      - uses: actions/setup-node@v2
        with:
          node-version: '18'

      - run: npm run install:all
      - run: npm run build
      - run: npm run test:contracts

      - name: Deploy to Vercel
        run: vercel --prod --token ${{ secrets.VERCEL_TOKEN }}

      - name: Deploy to Railway
        run: railway deploy --token ${{ secrets.RAILWAY_TOKEN }}
```

---

## Support & Resources

- **Vercel Docs**: https://vercel.com/docs
- **Railway Docs**: https://docs.railway.app
- **Alchemy Docs**: https://docs.alchemy.com
- **Hardhat Docs**: https://hardhat.org/docs
- **The Graph Docs**: https://thegraph.com/docs/

---

## Completion Checklist

- [ ] Smart contract deployed to Sepolia
- [ ] Smart contract verified on Etherscan
- [ ] PostgreSQL database set up
- [ ] Backend deployed to Railway/Render
- [ ] Frontend deployed to Vercel
- [ ] Event listener running
- [ ] All environment variables configured
- [ ] CORS properly configured
- [ ] Wallet connection working
- [ ] Agent purchasing works end-to-end
- [ ] Events are being indexed
- [ ] Health checks passing
- [ ] Performance acceptable
- [ ] Security review completed

---

**Next Steps After Deployment:**

1. Monitor application for 24 hours
2. Run load testing
3. Get smart contract audited
4. Plan mainnet deployment
5. Set up monitoring and alerts
6. Create incident response plan

**Status: READY FOR PRODUCTION** ✅

