# AgentMart - Project Structure

```
AgentMart/
├── README.md                          # Main documentation
├── QUICKSTART.md                      # Quick setup guide
├── CONTRIBUTING.md                    # Contribution guidelines
├── CHANGELOG.md                       # Version history
├── .gitignore                         # Git ignore rules
├── .env.example                       # Environment template
├── package.json                       # Root package file (workspaces)
│
├── frontend/                          # React + Vite frontend
│   ├── package.json                  # Frontend dependencies
│   ├── tsconfig.json                 # TypeScript config
│   ├── vite.config.ts                # Vite configuration
│   ├── tailwind.config.js            # Tailwind CSS config
│   ├── postcss.config.js             # PostCSS config
│   ├── index.html                    # HTML entry point
│   ├── .env.example                  # Frontend env template
│   │
│   └── src/
│       ├── main.tsx                  # App entry point
│       ├── App.tsx                   # Main App component
│       ├── index.css                 # Global styles (Tailwind)
│       ├── api.ts                    # API client (REST + GraphQL)
│       │
│       ├── components/               # React components
│       │   ├── WalletConnect.tsx    # Wallet connection + auth
│       │   ├── AgentList.tsx        # Agent marketplace grid
│       │   ├── AgentDetail.tsx      # Agent detail page
│       │   └── BuyButton.tsx        # Purchase flow component
│       │
│       ├── state/
│       │   └── useStore.ts          # Zustand global state
│       │
│       ├── utils/
│       │   ├── wagmiConfig.ts       # wagmi configuration
│       │   └── ethers.ts            # ethers.js helpers
│       │
│       └── hooks/
│           └── useSocketListener.ts  # Socket.io listener hook
│
├── backend/                          # Express API backend
│   ├── package.json                 # Backend dependencies
│   ├── tsconfig.json                # TypeScript config
│   │
│   └── src/
│       ├── index.ts                 # Express app + Socket.io
│       ├── listener.ts              # Event listener (Alchemy WS)
│       ├── relayer.ts               # Server-side transaction signer
│       │
│       ├── db/
│       │   └── index.ts             # PostgreSQL client (pg)
│       │
│       ├── routes/
│       │   ├── auth.ts              # Wallet sign-in endpoints
│       │   ├── agents.ts            # Agent CRUD endpoints
│       │   └── purchase.ts          # Purchase/order endpoints
│       │
│       └── types/
│           └── index.ts             # TypeScript type definitions
│
├── contracts/                        # Hardhat + Solidity
│   ├── package.json                 # Contract dependencies
│   ├── tsconfig.json                # TypeScript config
│   ├── hardhat.config.ts            # Hardhat configuration
│   │
│   ├── contracts/
│   │   └── AgentMarket.sol          # Main smart contract
│   │
│   ├── scripts/
│   │   └── deploy.ts                # Deployment script
│   │
│   ├── test/
│   │   ├── AgentMarket.test.ts     # Contract unit tests
│   │   └── gas-usage.test.ts       # Gas analysis tests
│   │
│   └── abi/
│       └── AgentMarket.json         # Contract ABI (generated)
│
├── subgraph/                         # The Graph indexing
│   ├── package.json                 # Subgraph dependencies
│   ├── README.md                    # Subgraph documentation
│   ├── schema.graphql               # GraphQL schema
│   ├── subgraph.yaml                # Subgraph manifest
│   │
│   ├── mappings/
│   │   └── mapping.ts               # Event handlers
│   │
│   └── abis/
│       └── AgentMarket.json         # Contract ABI (copy)
│
└── scripts/                          # Utility scripts
    ├── migrate.sql                   # Database schema
    ├── seed_agents.sql               # Sample data
    ├── deploy_contract.sh            # Contract deployment helper
    └── setup_local.sh                # Local setup automation
```

## Key Files Overview

### Configuration Files

| File | Purpose |
|------|---------|
| `package.json` | Root monorepo workspace configuration |
| `.env.example` | Environment variable template |
| `.gitignore` | Files to exclude from Git |

### Frontend Core

| File | Purpose |
|------|---------|
| `frontend/src/App.tsx` | Main application component with routing |
| `frontend/src/main.tsx` | React entry point with providers |
| `frontend/src/api.ts` | REST and GraphQL API client |
| `frontend/src/state/useStore.ts` | Zustand global state management |
| `frontend/src/utils/ethers.ts` | Blockchain interaction helpers |

### Backend Core

| File | Purpose |
|------|---------|
| `backend/src/index.ts` | Express server + Socket.io setup |
| `backend/src/listener.ts` | Alchemy WebSocket event listener |
| `backend/src/relayer.ts` | Server-side transaction signing |
| `backend/src/routes/auth.ts` | JWT authentication endpoints |
| `backend/src/routes/purchase.ts` | Order creation and management |

### Smart Contract

| File | Purpose |
|------|---------|
| `contracts/contracts/AgentMarket.sol` | Main marketplace contract |
| `contracts/scripts/deploy.ts` | Multi-network deployment script |
| `contracts/test/AgentMarket.test.ts` | Comprehensive unit tests |
| `contracts/hardhat.config.ts` | Network and compiler settings |

### Database

| File | Purpose |
|------|---------|
| `scripts/migrate.sql` | Database schema creation |
| `scripts/seed_agents.sql` | Sample agent data |

### The Graph

| File | Purpose |
|------|---------|
| `subgraph/schema.graphql` | Entity definitions |
| `subgraph/mappings/mapping.ts` | Event handler logic |
| `subgraph/subgraph.yaml` | Subgraph configuration |

## Technology Stack by Component

### Frontend Stack
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Web3**: wagmi + ethers.js + RainbowKit
- **State**: Zustand
- **Styling**: Tailwind CSS
- **Real-time**: Socket.io Client
- **HTTP**: Axios

### Backend Stack
- **Runtime**: Node.js + TypeScript
- **Framework**: Express
- **Database**: PostgreSQL + pg driver
- **Authentication**: JWT + ethers signature verification
- **Web3**: ethers.js + Alchemy SDK
- **Real-time**: Socket.io
- **Security**: Helmet + CORS + Rate Limiting

### Blockchain Stack
- **Smart Contracts**: Solidity 0.8.24
- **Framework**: Hardhat
- **Testing**: Hardhat + Chai
- **Provider**: Alchemy
- **Libraries**: OpenZeppelin Contracts

### DevOps Stack
- **Package Manager**: npm (workspaces)
- **Process Manager**: concurrently
- **Database**: PostgreSQL
- **Deployment**: Shell scripts

## File Size Summary

- **Total Files**: ~50+
- **Total Lines of Code**: ~5,000+
- **Smart Contract**: ~200 lines
- **Frontend Components**: ~1,500 lines
- **Backend API**: ~800 lines
- **Tests**: ~500 lines
- **Documentation**: ~2,000 lines

## Getting Started

See [QUICKSTART.md](QUICKSTART.md) for setup instructions.
