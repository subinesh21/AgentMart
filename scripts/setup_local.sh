#!/bin/bash

# AgentMart Local Setup Script
# Quick setup for local development

set -e

echo "🚀 AgentMart Local Setup"
echo "========================"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env from .env.example..."
    cp .env.example .env
    echo "⚠️  Please edit .env and add your configuration!"
    echo "   Required: ALCHEMY_API_KEY, DATABASE_URL, JWT_SECRET"
    exit 1
fi

echo "✅ .env file found"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm run install:all

# Check PostgreSQL
echo ""
echo "🔍 Checking PostgreSQL..."
if ! command -v psql &> /dev/null; then
    echo "⚠️  PostgreSQL not found. Please install it:"
    echo "   macOS: brew install postgresql"
    echo "   Ubuntu: sudo apt-get install postgresql"
    echo "   Windows: Download from postgresql.org"
    exit 1
fi

echo "✅ PostgreSQL is installed"

# Create database
echo ""
echo "📊 Setting up database..."
read -p "Create database 'agentmart'? (y/n): " create_db
if [ "$create_db" = "y" ]; then
    createdb agentmart || echo "Database might already exist"
    
    echo "Running migrations..."
    psql agentmart -f scripts/migrate.sql
    
    echo "Seeding data..."
    psql agentmart -f scripts/seed_agents.sql
    
    echo "✅ Database setup complete"
fi

# Start Hardhat node
echo ""
echo "⛓️  Starting local blockchain..."
read -p "Start Hardhat node in a new terminal? (y/n): " start_node
if [ "$start_node" = "y" ]; then
    echo "Run this in a new terminal:"
    echo "  cd contracts && npx hardhat node"
    echo ""
    read -p "Press Enter after starting Hardhat node..."
fi

# Deploy contract
echo ""
echo "📄 Deploying smart contract..."
read -p "Deploy contract to localhost? (y/n): " deploy_contract
if [ "$deploy_contract" = "y" ]; then
    cd contracts
    npx hardhat run scripts/deploy.ts --network localhost
    cd ..
    
    echo ""
    echo "⚠️  Copy the CONTRACT_ADDRESS to your .env file!"
    read -p "Press Enter after updating .env..."
fi

# All set
echo ""
echo "🎉 Setup complete!"
echo ""
echo "To start development:"
echo "  npm run dev:start"
echo ""
echo "This will start:"
echo "  - Frontend (http://localhost:5173)"
echo "  - Backend API (http://localhost:3001)"
echo "  - Event Listener"
echo ""
echo "Happy coding! 🚀"
