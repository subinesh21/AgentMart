# 📋 AgentMart Setup Checklist

Use this checklist to ensure you have everything set up correctly.

## Prerequisites

- [ ] Node.js >= 18 installed (`node --version`)
- [ ] npm >= 9 installed (`npm --version`)
- [ ] PostgreSQL >= 14 installed (`psql --version`)
- [ ] Git installed (`git --version`)
- [ ] MetaMask browser extension installed
- [ ] Code editor (VS Code recommended)

## Accounts & Keys

- [ ] Alchemy account created (https://www.alchemy.com/)
- [ ] Alchemy API key obtained
- [ ] WalletConnect project ID (optional, https://cloud.walletconnect.com/)
- [ ] Etherscan API key (optional, for contract verification)

## Environment Setup

- [ ] `.env` file created from `.env.example`
- [ ] `ALCHEMY_API_KEY` set in `.env`
- [ ] `DATABASE_URL` configured in `.env`
- [ ] `JWT_SECRET` generated and set
- [ ] `RELAY_PRIVATE_KEY` generated (new wallet)
- [ ] `frontend/.env` created from `frontend/.env.example`
- [ ] `VITE_ALCHEMY_API_KEY` set in `frontend/.env`
- [ ] `VITE_WALLETCONNECT_PROJECT_ID` set in `frontend/.env`

## Installation

- [ ] Root dependencies installed (`npm install`)
- [ ] Frontend dependencies installed (`cd frontend && npm install`)
- [ ] Backend dependencies installed (`cd backend && npm install`)
- [ ] Contract dependencies installed (`cd contracts && npm install`)
- [ ] All workspaces installed (`npm run install:all`)

## Database Setup

- [ ] PostgreSQL server running
- [ ] Database `agentmart` created (`createdb agentmart`)
- [ ] Migrations executed (`npm run migrate:db`)
- [ ] Seed data loaded (`npm run seed:db`)
- [ ] Database connection tested (`psql agentmart -c "SELECT COUNT(*) FROM agents;"`)

## Smart Contract

### Local Development
- [ ] Hardhat node started (`cd contracts && npx hardhat node`)
- [ ] Contract deployed to localhost (`npx hardhat run scripts/deploy.ts --network localhost`)
- [ ] Contract address copied to `.env` (`CONTRACT_ADDRESS`)
- [ ] Contract address copied to `frontend/.env` (`VITE_CONTRACT_ADDRESS`)

### Testnet (Sepolia)
- [ ] Deployer wallet has Sepolia ETH (from faucet)
- [ ] Contract deployed to Sepolia (`npm run deploy:sepolia`)
- [ ] Contract address updated in `.env` files
- [ ] Contract verified on Etherscan (optional)

## Application Startup

- [ ] All services start successfully (`npm run dev:start`)
- [ ] Frontend accessible at http://localhost:5173
- [ ] Backend API accessible at http://localhost:3001
- [ ] Event listener running (check terminal output)
- [ ] No errors in console/terminal

## Functional Testing

### Wallet Connection
- [ ] "Connect Wallet" button visible
- [ ] MetaMask connection successful
- [ ] Correct network selected (Sepolia or localhost)
- [ ] "Sign In" button appears
- [ ] Wallet signature successful
- [ ] JWT token received
- [ ] User address displayed

### Browse Agents
- [ ] Agent list loads
- [ ] 8 sample agents visible
- [ ] Category filters work
- [ ] Agent cards display correctly
- [ ] Clicking agent opens detail page

### Purchase Flow
- [ ] Agent detail page loads
- [ ] Price displayed correctly
- [ ] "Buy Agent" button enabled (after sign in)
- [ ] Purchase modal opens
- [ ] Both purchase modes available (client + relay)
- [ ] Transaction confirmation works
- [ ] Transaction hash received
- [ ] Etherscan link works

### Real-time Updates
- [ ] Socket.io connection established
- [ ] Event listener detects purchase event
- [ ] Order status updates to "confirmed"
- [ ] Toast notification appears
- [ ] Order visible in database

## Optional Setup

### The Graph
- [ ] Contract ABI copied to `subgraph/abis/`
- [ ] `subgraph.yaml` updated with contract address
- [ ] Subgraph code generated (`npm run subgraph:codegen`)
- [ ] Subgraph built (`npm run subgraph:build`)
- [ ] Deployed to The Graph Studio (optional)

### Relayer Wallet
- [ ] Relayer wallet has ETH for gas (if using server-relay)
- [ ] Balance checked (`npm run check-relayer-balance` - if implemented)

## Troubleshooting

If you encounter issues:

- [ ] Check all `.env` files are configured
- [ ] Verify PostgreSQL is running
- [ ] Ensure correct network in MetaMask
- [ ] Check contract address is set
- [ ] Review terminal logs for errors
- [ ] See [QUICKSTART.md](QUICKSTART.md) troubleshooting section

## Development Workflow

- [ ] Git repository initialized
- [ ] Initial commit made
- [ ] Feature branch created
- [ ] Development environment working

## Documentation Review

- [ ] Read [README.md](README.md)
- [ ] Reviewed [QUICKSTART.md](QUICKSTART.md)
- [ ] Checked [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)
- [ ] Understood [CONTRIBUTING.md](CONTRIBUTING.md)

## Next Steps

- [ ] Test all features thoroughly
- [ ] Add custom agents
- [ ] Customize UI/branding
- [ ] Integrate OpenAI (optional)
- [ ] Deploy to testnet
- [ ] Plan production deployment

---

## Completion Status

**Total Items**: 75+
**Completed**: _____ / 75+

Once all items are checked, you're ready to build! 🎉

---

**Tips:**
- Work through checklist in order
- Don't skip prerequisites
- Test each section before moving on
- Keep terminal logs visible for debugging
- Ask for help if stuck

**Ready to start?** → [QUICKSTART.md](QUICKSTART.md)
