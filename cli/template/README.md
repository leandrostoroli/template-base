# my-clean-app

A full-stack Next.js application

## Features

- ⚡ **Next.js 15** with App Router and Turbopack
- 🔐 **Authentication** with Better Auth (Email/Password + OAuth)
- 🗄️ **Database** with Drizzle ORM and PostgreSQL
- 🎨 **UI Components** with Tailwind CSS and Radix UI
- 📊 **GraphQL API** with GraphQL Yoga
- 🐳 **Docker** support for local development
- 🔧 **TypeScript** throughout
- 📱 **Responsive Design** with mobile-first approach

## Getting Started

### Quick Start with Docker (Recommended)

1. Install dependencies:
```bash
npm install
```

2. Set up your environment variables:
```bash
cp .env.example .env
```
The `.env` file is already configured with default values for Docker.

3. Start PostgreSQL with Docker:
```bash
chmod +x docker.sh
./docker.sh start
```

4. Set up the database:
```bash
npm run db:push
```

5. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Docker Commands

The project includes a `docker.sh` script for easy Docker management:

```bash
./docker.sh start    # Start PostgreSQL
./docker.sh stop     # Stop services
./docker.sh restart  # Restart services
./docker.sh logs     # View logs
./docker.sh status   # Check service status
./docker.sh psql     # Connect to PostgreSQL CLI
./docker.sh reset    # Reset all data (WARNING: deletes everything)
```

Or use docker-compose directly:

```bash
docker-compose up -d      # Start services
docker-compose down       # Stop services
docker-compose logs -f    # View logs
```

## Project Structure

- `/src/app` - Next.js App Router pages and API routes
- `/src/components` - Reusable React components
- `/src/lib` - Utility functions and configurations
- `/src/db` - Drizzle ORM schema and database client
- `/src/hooks` - Custom React hooks
- `/src/types` - TypeScript type definitions
- `docker-compose.yml` - Docker services configuration
- `docker.sh` - Docker management script

## Environment Variables

Check `.env.example` for all required environment variables.

## Deploy

The easiest way to deploy your Next.js app is to use [Vercel](https://vercel.com/).

---

Created with [create-fullstack-app](https://www.npmjs.com/package/create-fullstack-app)
