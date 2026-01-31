# Corelia

P2P platform for secure digital asset trading in Telegram.

## Features

- **Blockchain Fingerprinting** - Each asset is hashed on TON blockchain
- **Smart Contract Escrow** - Funds are locked until conditions are met
- **AI Risk Analysis** - Price verification and suspicious activity detection

## Tech Stack

### Backend
- Node.js 20+, Fastify, TypeScript
- Prisma ORM, PostgreSQL
- JWT authentication with Telegram verification

### Frontend
- React 18, TypeScript, Vite
- Zustand for state management
- Tailwind CSS with custom dark theme
- Telegram Mini App SDK

### Blockchain
- TON Network
- Tact smart contracts

## Quick Start

### Development

```bash
# Start PostgreSQL
docker-compose up postgres -d

# Backend
cd backend
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate dev
npm run dev

# Frontend (new terminal)
cd frontend
npm install
cp .env.example .env
npm run dev
```

### Docker

```bash
docker-compose up -d
```

## API Endpoints

See [API Documentation](http://localhost:3000/documentation) when running.

## Project Structure

```
corelia/
├── backend/          # Fastify API server
├── frontend/         # React Telegram Mini App
├── contracts/        # TON smart contracts
└── docker-compose.yml
```

## License

MIT
