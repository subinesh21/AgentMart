#!/bin/bash

set -e

echo "🚀 AgentMart Local Deployment"
echo "=============================="

if [ ! -f .env ]; then
  echo "⚠️  .env file not found. Please create one from .env.example"
  echo "Required variables:"
  echo "  - ALCHEMY_API_KEY"
  echo "  - DATABASE_URL"
  echo "  - JWT_SECRET"
  echo "  - RELAY_PRIVATE_KEY"
  exit 1
fi

source .env

echo "✅ Environment loaded"

if [ -z "$DATABASE_URL" ]; then
  echo "❌ DATABASE_URL not set in .env"
  exit 1
fi

echo "📦 Installing dependencies..."
npm install --silent

echo "🗄️  Setting up database..."
DB_NAME=$(echo $DATABASE_URL | sed -n 's/.*\/\([^?]*\).*/\1/p')
echo "Database: $DB_NAME"

psql $DATABASE_URL -f scripts/migrate.sql 2>/dev/null || echo "⚠️  Migrations may already be applied"
psql $DATABASE_URL -f scripts/seed_agents.sql 2>/dev/null || echo "⚠️  Seed data may already exist"

echo "✅ Database ready"

echo "🔗 Starting Hardhat node (background)..."
cd contracts
npx hardhat node > /tmp/hardhat.log 2>&1 &
HARDHAT_PID=$!
echo "Hardhat PID: $HARDHAT_PID"
cd ..

sleep 5

echo "📝 Deploying smart contract..."
cd contracts
DEPLOY_OUTPUT=$(npx hardhat run scripts/deploy.ts --network localhost 2>&1)
echo "$DEPLOY_OUTPUT"

CONTRACT_ADDR=$(echo "$DEPLOY_OUTPUT" | grep "AgentMarket deployed to:" | awk '{print $4}')

if [ -z "$CONTRACT_ADDR" ]; then
  CONTRACT_ADDR="0x5FbDB2315678afecb367f032d93F642f64180aa3"
  echo "⚠️  Using default Hardhat contract address"
fi

echo "✅ Contract deployed: $CONTRACT_ADDR"
cd ..

if grep -q "^CONTRACT_ADDRESS=" .env; then
  sed -i '' "s|^CONTRACT_ADDRESS=.*|CONTRACT_ADDRESS=$CONTRACT_ADDR|" .env
else
  echo "CONTRACT_ADDRESS=$CONTRACT_ADDR" >> .env
fi

if [ -f frontend/.env ]; then
  if grep -q "^VITE_CONTRACT_ADDRESS=" frontend/.env; then
    sed -i '' "s|^VITE_CONTRACT_ADDRESS=.*|VITE_CONTRACT_ADDRESS=$CONTRACT_ADDR|" frontend/.env
  else
    echo "VITE_CONTRACT_ADDRESS=$CONTRACT_ADDR" >> frontend/.env
  fi
else
  cp frontend/.env.example frontend/.env
  sed -i '' "s|^VITE_CONTRACT_ADDRESS=.*|VITE_CONTRACT_ADDRESS=$CONTRACT_ADDR|" frontend/.env
  sed -i '' "s|^VITE_ALCHEMY_API_KEY=.*|VITE_ALCHEMY_API_KEY=$ALCHEMY_API_KEY|" frontend/.env
fi

if [ -f backend/.env ]; then
  if grep -q "^CONTRACT_ADDRESS=" backend/.env; then
    sed -i '' "s|^CONTRACT_ADDRESS=.*|CONTRACT_ADDRESS=$CONTRACT_ADDR|" backend/.env
  else
    echo "CONTRACT_ADDRESS=$CONTRACT_ADDR" >> backend/.env
  fi
else
  cp backend/.env.example backend/.env
  sed -i '' "s|^CONTRACT_ADDRESS=.*|CONTRACT_ADDRESS=$CONTRACT_ADDR|" backend/.env
  sed -i '' "s|^ALCHEMY_API_KEY=.*|ALCHEMY_API_KEY=$ALCHEMY_API_KEY|" backend/.env
  sed -i '' "s|^DATABASE_URL=.*|DATABASE_URL=$DATABASE_URL|" backend/.env
  sed -i '' "s|^JWT_SECRET=.*|JWT_SECRET=$JWT_SECRET|" backend/.env
  sed -i '' "s|^RELAY_PRIVATE_KEY=.*|RELAY_PRIVATE_KEY=$RELAY_PRIVATE_KEY|" backend/.env
fi

echo "✅ Environment files configured"

echo ""
echo "🎉 Deployment Complete!"
echo "======================="
echo ""
echo "📍 Services:"
echo "   Frontend:  http://localhost:5173"
echo "   Backend:   http://localhost:3001"
echo "   Hardhat:   http://localhost:8545"
echo ""
echo "📝 Contract: $CONTRACT_ADDR"
echo ""
echo "▶️  Start all services:"
echo "   npm run dev:start"
echo ""
echo "🛑 Stop Hardhat node:"
echo "   kill $HARDHAT_PID"
echo ""
