#!/bin/bash

# AgentMart Contract Deployment Script
# This script deploys the AgentMarket smart contract and updates .env

set -e

echo "🚀 AgentMart Contract Deployment"
echo "================================"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ Error: .env file not found"
    echo "Please copy .env.example to .env and configure it"
    exit 1
fi

# Load environment variables
source .env

# Check required variables
if [ -z "$ALCHEMY_API_KEY" ]; then
    echo "❌ Error: ALCHEMY_API_KEY not set in .env"
    exit 1
fi

if [ -z "$RELAY_PRIVATE_KEY" ]; then
    echo "❌ Error: RELAY_PRIVATE_KEY not set in .env"
    echo "Generate a new wallet private key for the relayer"
    exit 1
fi

# Prompt for network
echo "Select deployment network:"
echo "1) localhost (Hardhat node)"
echo "2) sepolia (testnet)"
echo "3) mainnet (production)"
read -p "Enter choice [1-3]: " network_choice

case $network_choice in
    1)
        NETWORK="localhost"
        echo ""
        echo "📝 Make sure Hardhat node is running:"
        echo "   cd contracts && npx hardhat node"
        echo ""
        read -p "Press Enter to continue..."
        ;;
    2)
        NETWORK="sepolia"
        ;;
    3)
        NETWORK="mainnet"
        echo ""
        echo "⚠️  WARNING: Deploying to MAINNET!"
        read -p "Are you sure? (yes/no): " confirm
        if [ "$confirm" != "yes" ]; then
            echo "Deployment cancelled"
            exit 0
        fi
        ;;
    *)
        echo "Invalid choice"
        exit 1
        ;;
esac

echo ""
echo "Network: $NETWORK"
echo "Deployer: Using RELAY_PRIVATE_KEY from .env"
echo ""

# Navigate to contracts directory
cd contracts

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing contract dependencies..."
    npm install
fi

# Compile contracts
echo "🔨 Compiling contracts..."
npx hardhat compile

# Deploy
echo "🚀 Deploying AgentMarket contract to $NETWORK..."
if [ "$NETWORK" = "localhost" ]; then
    npx hardhat run scripts/deploy.ts --network localhost
else
    npx hardhat run scripts/deploy.ts --network $NETWORK
fi

echo ""
echo "✅ Deployment complete!"
echo ""
echo "Next steps:"
echo "1. Copy the CONTRACT_ADDRESS to your .env file"
echo "2. Update frontend .env with VITE_CONTRACT_ADDRESS"
echo "3. Update subgraph/subgraph.yaml with contract address"
echo "4. Run 'npm run migrate:db' to set up the database"
echo "5. Run 'npm run seed:db' to add sample agents"
echo ""

if [ "$NETWORK" != "localhost" ]; then
    echo "6. Verify contract on Etherscan:"
    echo "   cd contracts && npx hardhat verify --network $NETWORK <CONTRACT_ADDRESS>"
fi
