#!/bin/bash

cat << "EOF"
╔═══════════════════════════════════════════╗
║        🤖 AgentMart Quick Start 🚀        ║
║   Decentralized AI Agent Marketplace      ║
╚═══════════════════════════════════════════╝
EOF

echo ""
echo "📋 Pre-flight Checklist:"
echo ""

check_command() {
  if command -v $1 &> /dev/null; then
    echo "✅ $1 installed"
    return 0
  else
    echo "❌ $1 not found"
    return 1
  fi
}

ALL_GOOD=true

check_command node || ALL_GOOD=false
check_command npm || ALL_GOOD=false
check_command psql || ALL_GOOD=false

if [ "$ALL_GOOD" = false ]; then
  echo ""
  echo "❌ Missing required dependencies. Please install:"
  echo "   - Node.js 18+ (https://nodejs.org)"
  echo "   - PostgreSQL 14+ (https://postgresql.org)"
  exit 1
fi

echo ""
echo "✅ All system dependencies found!"
echo ""

if [ ! -f .env ]; then
  echo "⚙️  Setting up environment..."
  echo ""
  read -p "Enter Alchemy API Key: " ALCHEMY_KEY
  read -p "Enter Database URL (e.g., postgresql://user:pass@localhost:5432/agentmart): " DB_URL
  read -sp "Enter JWT Secret (32+ chars): " JWT_SEC
  echo ""
  read -sp "Enter Relay Private Key (with 0x prefix): " RELAY_KEY
  echo ""
  
  cat > .env << ENVEOF
ALCHEMY_API_KEY=$ALCHEMY_KEY
DATABASE_URL=$DB_URL
JWT_SECRET=$JWT_SEC
RELAY_PRIVATE_KEY=$RELAY_KEY
CONTRACT_ADDRESS=
ENVEOF
  
  echo "✅ .env created"
else
  echo "✅ .env already exists"
fi

echo ""
echo "🎯 What would you like to do?"
echo ""
echo "1) Full local deployment (recommended for first time)"
echo "2) Start development servers only"
echo "3) Run tests"
echo "4) Exit"
echo ""

read -p "Choose [1-4]: " choice

case $choice in
  1)
    echo ""
    echo "🚀 Starting full deployment..."
    chmod +x scripts/deploy_local.sh
    ./scripts/deploy_local.sh
    ;;
  2)
    echo ""
    echo "🔧 Starting dev servers..."
    npm run dev:start
    ;;
  3)
    echo ""
    echo "🧪 Running tests..."
    cd contracts && npx hardhat test
    ;;
  4)
    echo "👋 Goodbye!"
    exit 0
    ;;
  *)
    echo "❌ Invalid choice"
    exit 1
    ;;
esac
