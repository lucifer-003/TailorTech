# TailorTech - On-Demand Tailoring Platform

A modern, production-ready MVP for booking tailoring services, tracking orders, and receiving AI-powered style recommendations.

## Project Structure

```
tailortech/
├── client/          # React + Vite frontend
├── server/          # Node.js + Express backend
└── docs/            # Documentation
```

## Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account

### Environment Setup

1. **Create Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Create a new project
   - Get your URL and API keys

2. **Frontend Setup**
```bash
cd client
npm install
cp .env.example .env.local
# Add your Supabase credentials to .env.local
npm run dev
```

3. **Backend Setup**
```bash
cd server
npm install
cp .env.example .env.local
# Add your Supabase credentials to .env.local
npm run dev
```

### Access the Application
- Frontend: http://localhost:5173
- Backend: http://localhost:5000

## Tech Stack

- **Frontend**: React 19 + Vite + Tailwind CSS + React Router
- **Backend**: Node.js + Express.js
- **Database**: Supabase PostgreSQL
- **Authentication**: Supabase Auth
- **AI**: Google Gemini API
- **Deployment**: Vercel (frontend), Render (backend)

## Development Phases

1. ✅ Phase 1: Project Setup & Authentication
2. ⏳ Phase 2: Landing Page
3. ⏳ Phase 3: Booking Flow
4. ⏳ Phase 4: Dashboard & Order Details
5. ⏳ Phase 5: Profile Management
6. ⏳ Phase 6: AI Style Assistant
7. ⏳ Phase 7: Order Tracking
8. ⏳ Phase 8: Performance & Deployment

## Documentation

- [Architecture Overview](./docs/ARCHITECTURE.md)
- [Database Schema](./docs/DATABASE.md)
- [API Endpoints](./docs/API.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)

## License

MIT
