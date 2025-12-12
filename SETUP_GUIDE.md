# 🚀 AgentMart Step-by-Step Setup Guide

## Current Status
✅ Node.js v25.0.0 installed
✅ npm v11.6.2 installed
✅ All project dependencies installed
⚠️ PostgreSQL not detected - we'll handle this!

---

## Step 1: Install PostgreSQL

### Option A: Use Homebrew (Recommended for macOS)
```bash
brew install postgresql@15
brew services start postgresql@15
```

### Option B: Download Installer
1. Visit: https://postgresapp.com/ (easiest for macOS)
2. Download and install Postgres.app
3. Open Postgres.app and start the server

### Option C: Skip PostgreSQL (Use SQLite for quick testing)
If you want to skip PostgreSQL setup for now, I can modify the project to use SQLite instead.

**Let me know which option you prefer, and I'll continue!**

---

## Step 2: Create .env File

Once PostgreSQL is ready, run this command:

```bash
cat > .env << 'EOF'
ALCHEMY_API_KEY=your_alchemy_key_here
DATABASE_URL=postgresql://$(whoami)@localhost:5432/agentmart
JWT_SECRET=$(openssl rand -base64 32)
RELAY_PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
CONTRACT_ADDRESS=
EOF
```

**Important**: Replace `your_alchemy_key_here` with your actual Alchemy API key from https://dashboard.alchemy.com

**Note**: The RELAY_PRIVATE_KEY shown above is the default Hardhat test account #0. **Never use this in production!**

---

## Step 3: Get Alchemy API Key

1. Go to https://dashboard.alchemy.com
2. Sign up or log in (free account is fine)
3. Click "Create App"
4. Select:
   - Chain: Ethereum
   - Network: Sepolia (for testnet) or Mainnet
   - Name: AgentMart
5. Copy your API key
6. Update `.env` file:
   ```bash
   # Replace the placeholder with your key
   sed -i '' 's/your_alchemy_key_here/YOUR_ACTUAL_KEY/' .env
   ```

---

## Step 4: Setup Database

### Create the database:
```bash
createdb agentmart
```

### Run migrations:
```bash
psql agentmart < scripts/migrate.sql
```

### Seed sample data (8 AI agents):
```bash
psql agentmart < scripts/seed_agents.sql
```

### Verify database setup:
```bash
psql agentmart -c "SELECT COUNT(*) FROM agents;"
```
You should see: `count: 8`

---

## Step 5: Deploy Smart Contract Locally

### Terminal 1 - Start Hardhat Node (keep this running):
```bash
cd contracts
npx hardhat node
```

This will show you 20 test accounts with private keys and 10000 ETH each.

### Terminal 2 - Deploy Contract:
```bash
cd contracts
npx hardhat run scripts/deploy.ts --network localhost
```

Look for output like:
```
AgentMarket deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
```

### Update .env with contract address:
```bash
# Copy the address from terminal output
echo "CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3" >> .env
```

---

## Step 6: Start All Services

### Option A: Start everything with one command:
```bash
npm run dev:start
```

This starts:
- Frontend dev server (port 5173)
- Backend API server (port 3001)
- Event listener (background)

### Option B: Start services individually (3 terminals):

**Terminal 1 - Frontend:**
```bash
cd frontend
npm run dev
```

**Terminal 2 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 3 - Event Listener:**
```bash
cd backend
npm run listener
```

---

## Step 7: Access & Test Application

1. **Open Browser**: http://localhost:5173

2. **Connect Wallet**:
   - Click "Connect Wallet" button
   - Choose MetaMask
   - Import Hardhat Test Account:
     - Private Key: `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`
     - Network: Add custom RPC
       - Network Name: Hardhat Local
       - RPC URL: http://localhost:8545
       - Chain ID: 31337
       - Currency: ETH

3. **Sign In**:
   - Click "Sign In" button
   - Sign the message in MetaMask

4. **Browse Agents**:
   - You should see 8 AI agents (Code Review, Content Writer, etc.)

5. **Purchase an Agent**:
   - Click any agent
   - Click "Buy Now"
   - Choose "Client-Side Purchase"
   - Confirm transaction in MetaMask
   - Wait for confirmation (should be instant on local network)

6. **Verify Purchase**:
   - Check console for real-time order update
   - Query database: `psql agentmart -c "SELECT * FROM orders;"`

---

## Troubleshooting

### Issue: "Cannot connect to database"
**Solution**: 
```bash
# Check if PostgreSQL is running
brew services list | grep postgresql

# Start if not running
brew services start postgresql@15

# Test connection
psql -l
```

### Issue: "Contract not deployed"
**Solution**:
```bash
# Make sure Hardhat node is running in Terminal 1
cd contracts
npx hardhat node

# In Terminal 2, deploy again
npx hardhat run scripts/deploy.ts --network localhost
```

### Issue: "MetaMask can't find network"
**Solution**:
1. Open MetaMask
2. Click network dropdown
3. Add Network → Add network manually
4. Enter Hardhat local network details (see Step 7)

### Issue: "CORS error in browser"
**Solution**:
```bash
# Check backend .env has correct FRONTEND_URL
echo "FRONTEND_URL=http://localhost:5173" >> backend/.env

# Restart backend server
```

### Issue: "Transaction fails with insufficient funds"
**Solution**:
- Make sure you imported Hardhat test account #0 which has 10000 ETH
- Check you're connected to Hardhat Local network (Chain ID: 31337)

---

## Quick Command Reference

```bash
# Create .env
cat > .env << 'EOF'
ALCHEMY_API_KEY=your_key
DATABASE_URL=postgresql://$(whoami)@localhost:5432/agentmart
JWT_SECRET=$(openssl rand -base64 32)
RELAY_PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
CONTRACT_ADDRESS=
EOF

# Setup database
createdb agentmart
psql agentmart < scripts/migrate.sql
psql agentmart < scripts/seed_agents.sql

# Terminal 1: Start Hardhat
cd contracts && npx hardhat node

# Terminal 2: Deploy contract
cd contracts && npx hardhat run scripts/deploy.ts --network localhost

# Terminal 3: Start all services
npm run dev:start

# Open browser
open http://localhost:5173
```

---

## What to Do Next?

**Reply with one of these:**
1. "Install PostgreSQL" - I'll help you install it
2. "Use SQLite instead" - I'll convert the project to use SQLite
3. "I installed PostgreSQL" - I'll continue with database setup
4. "Skip to deployment" - If you already have everything set up

**Or tell me where you're stuck and I'll help!**
