# Create Full-Stack App

A CLI tool to quickly create a full-stack Next.js application with authentication, database, and modern tooling.

## Features

The generated project includes:

- ⚡ **Next.js 15** with App Router and Turbopack
- 🔐 **Authentication** with Better Auth (Email/Password + OAuth)  
- 🗄️ **Database** with Drizzle ORM and PostgreSQL
- 🎨 **UI Components** with Tailwind CSS and Radix UI
- 📊 **GraphQL API** with GraphQL Yoga
- 📁 **File Upload** with AWS S3 integration (optional)
- 🔧 **TypeScript** throughout
- 📱 **Responsive Design** with mobile-first approach

## Usage

### Using npx (recommended)

```bash
npx create-fullstack-app my-app
```

### Using npm

```bash
npm install -g create-fullstack-app
create-fullstack-app my-app
```

### Options

- `--yes` or `-y`: Skip prompts and use default configuration

```bash
npx create-fullstack-app my-app --yes
```

## Interactive Setup

The CLI will ask you to configure:

1. **Project description**
2. **Database integration** (Drizzle ORM + PostgreSQL)
3. **Authentication** (Better Auth with email/password and OAuth)
4. **S3 file upload** integration
5. **AWS configuration** (if using S3)

## After Creation

1. Navigate to your project:
   ```bash
   cd my-app
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. Set up the database (if enabled):
   ```bash
   npm run db:push
   ```

5. Start development:
   ```bash
   npm run dev
   ```

## Project Structure

```
my-app/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/            # Authentication pages
│   │   ├── (main)/            # Main application pages  
│   │   ├── api/               # API routes
│   │   └── layout.tsx         # Root layout
│   ├── components/            # React components
│   │   ├── ui/               # Base UI components
│   │   └── ...               # Feature components
│   ├── lib/                  # Utility functions
│   ├── hooks/                # Custom React hooks
│   └── types/                # TypeScript definitions
│   ├── db/                  # Drizzle ORM schema and client
├── public/                   # Static assets
└── ...config files
```

## Environment Variables

The CLI creates `.env.example` with all required variables:

```env
# Database
DATABASE_URL="postgresql://localhost:5432/myapp"

# Authentication  
BETTER_AUTH_SECRET="your-secret-key-here"
GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

# AWS S3 (optional)
AWS_REGION="us-east-1"
S3_BUCKET_NAME=""
AWS_ACCESS_KEY_ID=""
AWS_SECRET_ACCESS_KEY=""
```

## Development

To work on the CLI itself:

1. Clone this repository
2. Install dependencies: `npm install`
3. Build: `npm run build`  
4. Test locally: `node dist/index.js my-test-app`

## Publishing

1. Update version in `package.json`
2. Build: `npm run build`
3. Publish: `npm publish`

## License

MIT