# AgentMart Backend Deployment Guide

## Overview

This guide covers deploying the Node.js + Express backend with PostgreSQL to production.

---

## Quick Comparison: Railway vs Render vs Fly.io

| Feature | Railway | Render | Fly.io |
|---------|---------|--------|--------|
| **Ease of Use** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ |
| **Cost** | $5/mo (free tier) | Free tier | Free tier |
| **Deployment** | Auto from Git | Auto from Git | Manual/Auto |
| **Database** | Built-in PostgreSQL | Auto provision | Manual |
| **Scaling** | Easy | Moderate | Advanced |
| **Support** | Excellent | Good | Good |

**Recommendation**: Railway for beginners, Render for production-grade, Fly.io for advanced users

---

## Option 1: Railway.app (Easiest)

### Step 1: Create Railway Account & Project

```bash
# 1. Go to https://railway.app
# 2. Sign up with GitHub
# 3. Create new project
```

### Step 2: Add PostgreSQL

1. Click "Add Plugin"
2. Select "PostgreSQL"
3. Wait for database to start (1-2 minutes)
4. Copy the connection string

Your DATABASE_URL will be auto-generated.

### Step 3: Configure Environment Variables

```bash
# 1. In Railway dashboard, go to your project
# 2. Click "Variables" tab
# 3. Add the following:

ALCHEMY_API_KEY=your_alchemy_key_here
CONTRACT_ADDRESS=0x... (from contract deployment)
DATABASE_URL=postgresql://... (auto-filled by PostgreSQL plugin)
JWT_SECRET=<generate random: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))">
RELAY_PRIVATE_KEY=0x... (optional, for gasless transactions)
NODE_ENV=production
PORT=3001
FRONTEND_URL=https://your-frontend-url.vercel.app
```

### Step 4: Deploy Backend

```bash
# 1. Install Railway CLI
npm install -g @railway/cli

# 2. Login to Railway
railway login

# 3. Link your project
cd /path/to/AgentMart/backend
railway link

# 4. Configure start command
# Railway should auto-detect, but if not:
# In dashboard: Settings > Start Command
# Set to: node dist/index.js

# 5. Deploy
railway up
```

### Step 5: Run Migrations

```bash
# After deployment, run migrations:
railway run psql $DATABASE_URL -f ../scripts/migrate.sql
railway run psql $DATABASE_URL -f ../scripts/seed_agents.sql
```

Or manually connect and run:

```bash
# Get your DATABASE_URL from Railway
railway variables

# Connect to database
psql postgresql://user:pass@host:port/dbname

# In psql:
\i ../scripts/migrate.sql
\i ../scripts/seed_agents.sql
```

### Step 6: Verify Deployment

```bash
# Get deployment URL
railway logs

# Test endpoint
curl https://your-backend-url.railway.app/health

# Expected response:
# {"status":"ok","timestamp":"2024-..."}
```

### Step 7: Start Event Listener

The event listener can run in the same instance or separately:

**Option A: In same process**
```bash
# Update Railway start command to:
# npm run dev:start
```

**Option B: Separate worker service**
```bash
# Create new Railway service
# Run: npm run listener
```

---

## Option 2: Render.com

### Step 1: Push to GitHub

```bash
git add .
git commit -m "Ready for Render deployment"
git push origin main
```

### Step 2: Create Render Service

1. Go to https://render.com
2. Sign up with GitHub
3. Click "New +" → "Web Service"
4. Select your GitHub repository
5. Configure:

```
Name: agentmart-backend
Runtime: Node
Build Command: npm run install:all && npm run build:backend
Start Command: cd backend && node dist/index.js
Plan: Free (or paid for production)
```

### Step 3: Create PostgreSQL Database

1. Click "New +" → "PostgreSQL"
2. Configure:

```
Name: agentmart-db
PostgreSQL Version: 14+
Instance Size: Free (or Starter)
```

3. Copy connection string
4. In web service, add environment variable:

```
DATABASE_URL=<postgres_connection_string>
```

### Step 4: Set Environment Variables

In Render dashboard for web service:

```
ALCHEMY_API_KEY=your_alchemy_key
CONTRACT_ADDRESS=0x...
JWT_SECRET=your_jwt_secret
DATABASE_URL=postgresql://... (from PostgreSQL service)
RELAY_PRIVATE_KEY=0x...
NODE_ENV=production
FRONTEND_URL=https://your-frontend.vercel.app
PORT=10000
```

### Step 5: Run Migrations

After deployment:

```bash
# Connect to your Render PostgreSQL
psql <your_database_url> -f scripts/migrate.sql
psql <your_database_url> -f scripts/seed_agents.sql
```

### Step 6: Verify Deployment

Your service will be at: `https://agentmart-backend.onrender.com`

```bash
curl https://agentmart-backend.onrender.com/health
```

### Step 7: Enable Auto-deploy

Settings → Auto-Deploy:
- Branch: main
- Deploy on push: ON

---

## Option 3: Fly.io (Advanced)

### Step 1: Install Fly CLI

```bash
curl -L https://fly.io/install.sh | sh
```

### Step 2: Login & Launch

```bash
flyctl auth login

cd backend

flyctl launch --name agentmart-backend \
  --region sea \
  --org personal
```

### Step 3: Configure fly.toml

```toml
# fly.toml

app = "agentmart-backend"
primary_region = "sea"

[build]
  builder = "heroku"

[env]
  NODE_ENV = "production"

[processes]
  app = "node dist/index.js"
  listener = "npm run listener"

[[services]]
  protocol = "tcp"
  internal_port = 3001
  processes = ["app"]

  [[services.ports]]
    port = 443
    handlers = ["tls", "http"]

[[services]]
  protocol = "tcp"
  internal_port = 3002
  processes = ["app"]

  [[services.ports]]
    port = 3002
```

### Step 4: Create PostgreSQL Database

```bash
fly postgres create --name agentmart-db

# It will output DATABASE_URL
```

### Step 5: Set Secrets

```bash
fly secrets set ALCHEMY_API_KEY=your_key
fly secrets set JWT_SECRET=your_secret
fly secrets set RELAY_PRIVATE_KEY=your_key
fly secrets set DATABASE_URL=postgresql://...
fly secrets set FRONTEND_URL=https://...
fly secrets set CONTRACT_ADDRESS=0x...
```

### Step 6: Deploy

```bash
fly deploy

# View logs
fly logs
```

### Step 7: Run Migrations

```bash
fly ssh console

# Inside SSH session:
cd /app
psql $DATABASE_URL -f scripts/migrate.sql
psql $DATABASE_URL -f scripts/seed_agents.sql
```

---

## Environment Variables Complete List

### Database
```env
DATABASE_URL=postgresql://user:password@host:5432/agentmart
```

### Blockchain
```env
ALCHEMY_API_KEY=your_alchemy_api_key
CONTRACT_ADDRESS=0x1234567890abcdef...
NETWORK=sepolia
```

### Authentication
```env
JWT_SECRET=your_32_byte_random_secret
JWT_EXPIRES_IN=7d
```

### Server Config
```env
PORT=3001
NODE_ENV=production
SOCKET_PORT=3002
```

### Frontend/CORS
```env
FRONTEND_URL=https://your-frontend.vercel.app
```

### Optional
```env
RELAY_PRIVATE_KEY=0x... # For gasless transactions
OPENAI_API_KEY=sk-... # For real agent execution
```

---

## Post-Deployment Setup

### 1. Run Database Migrations

```bash
# Connect to your database
psql $DATABASE_URL -f scripts/migrate.sql

# Seed sample data
psql $DATABASE_URL -f scripts/seed_agents.sql
```

### 2. Verify Health Endpoint

```bash
curl https://your-backend-url/health

# Expected:
# {"status":"ok","timestamp":"2024-01-01T00:00:00.000Z"}
```

### 3. Test API Endpoints

```bash
# Get agents
curl https://your-backend-url/api/agents

# Test authentication
curl -X POST https://your-backend-url/api/auth/sign-message \
  -H "Content-Type: application/json" \
  -d '{"address":"0x..."}'
```

### 4. Monitor Logs

**Railway**:
```bash
railway logs
```

**Render**:
- Go to Logs tab in dashboard

**Fly.io**:
```bash
fly logs
```

---

## Troubleshooting

### Backend won't start

**Check logs**:
```bash
railway logs  # or render/fly logs
```

**Common issues**:
1. Missing environment variables
2. Database connection failure
3. Port already in use

### Database connection fails

```bash
# Test connection
psql $DATABASE_URL -c "SELECT 1"

# Check credentials
echo $DATABASE_URL

# Reconnect
psql $DATABASE_URL
```

### Migrations fail

```bash
# Check if database exists
psql $DATABASE_URL -c "\l"

# Run migrations manually
psql $DATABASE_URL -f scripts/migrate.sql

# Check tables created
psql $DATABASE_URL -c "\dt"
```

### Event listener not receiving events

1. Verify CONTRACT_ADDRESS is set
2. Verify ALCHEMY_API_KEY is valid
3. Check logs: `railway logs`
4. Verify events are being emitted (check Etherscan)

### CORS errors

Check FRONTEND_URL in environment variables:
```bash
# Should match your Vercel domain exactly
FRONTEND_URL=https://your-app.vercel.app
```

### Out of memory

Increase Node memory:
```bash
NODE_OPTIONS=--max-old-space-size=2048 node dist/index.js
```

---

## Performance Optimization

### Database

Enable connection pooling:

```bash
# Install PgBouncer (if not auto-configured)
# Your provider may include this

# Or use connection pooling in Node:
# Already configured via pg driver
```

### Caching

Add Redis (optional):

```bash
# Railway: Add Redis plugin
# Render: Create Redis service
# Fly.io: fly postgres create --replica
```

### Rate Limiting

Already configured:
- 100 requests per 15 minutes per IP
- Adjust in `backend/src/index.ts`

---

## Monitoring & Alerts

### Railway Metrics
- Go to Metrics tab
- Monitor:
  - CPU usage
  - Memory usage
  - Request count
  - Response time

### Render Metrics
- Go to Metrics tab
- Similar monitoring

### Fly.io Metrics
```bash
fly metrics
fly status
```

### Setup Alerts

**Railway/Render**: Use dashboard notification settings

**Fly.io**:
```bash
fly checks create \
  --name health \
  --type http \
  --method GET \
  --path /health \
  --interval 10s \
  --timeout 5s
```

---

## Scaling

### Horizontal Scaling (Multiple Instances)

**Railway**:
- Settings → Instances
- Increase instance count

**Render**:
- Plan: Upgrade to paid
- Load balancing auto-configured

**Fly.io**:
```bash
fly scale count 2  # Scale to 2 instances
```

### Vertical Scaling (More Resources)

Upgrade to paid tier or larger instance type

---

## Backup & Recovery

### Database Backup

```bash
# Regular backups (Railway/Render do this automatically)

# Manual backup
pg_dump $DATABASE_URL > backup.sql

# Restore from backup
psql $DATABASE_URL < backup.sql
```

### Application Backup

GitHub is your backup:
```bash
git push origin main
```

---

## Zero-Downtime Deployment

### Strategy

1. Deploy new version
2. Health check passes
3. Load balancer switches traffic
4. Old instances removed

Your provider handles this automatically.

---

## Environment-Specific Configs

### Development
```env
NODE_ENV=development
PORT=3001
DATABASE_URL=postgresql://localhost:5432/agentmart
```

### Staging
```env
NODE_ENV=staging
PORT=3001
DATABASE_URL=postgresql://staging-db:5432/agentmart
ALCHEMY_API_KEY=staging_key
NETWORK=sepolia
```

### Production
```env
NODE_ENV=production
PORT=3001
DATABASE_URL=postgresql://prod-db:5432/agentmart
ALCHEMY_API_KEY=prod_key
NETWORK=sepolia (or mainnet)
```

---

## Security Checklist

- [x] Environment variables secured
- [x] No secrets in code
- [x] HTTPS/TLS enabled
- [x] CORS configured
- [x] Rate limiting enabled
- [x] Helmet security headers
- [x] Input validation
- [x] SQL injection prevention (parameterized queries)
- [x] JWT token security

---

## Cost Estimation

| Provider | Free Tier | Paid Tier |
|----------|-----------|-----------|
| Railway | $5 credit/month | $5-50/month |
| Render | PostgreSQL free | $7-100/month |
| Fly.io | 3 shared CPUs/month | $2-50/month |

**Recommendation for production**: ~$20-50/month for reliability

---

## Next Steps

1. ✅ Deploy backend
2. ✅ Run migrations
3. ✅ Verify endpoints
4. → Deploy frontend (see DEPLOYMENT_GUIDE.md)
5. → Deploy smart contract
6. → Test full integration
7. → Setup monitoring
8. → Consider mainnet deployment

---

## Support

**Railway Support**: https://docs.railway.app
**Render Support**: https://render.com/docs
**Fly.io Support**: https://fly.io/docs

---

**Status**: ✅ Backend deployment-ready

