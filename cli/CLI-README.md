# Full-Stack Template CLI

This project has been converted into an npx utility called `create-fullstack-app`.

## What's included

The CLI creates a full-stack Next.js application with:

- ⚡ **Next.js 15** with App Router and Turbopack
- 🔐 **Authentication** with Better Auth (Email/Password + OAuth)
- 🗄️ **Database** with Drizzle ORM and PostgreSQL  
- 🎨 **UI Components** with Tailwind CSS and Radix UI
- 📊 **GraphQL API** with GraphQL Yoga
- 📁 **File Upload** with AWS S3 integration (optional)
- 🔧 **TypeScript** throughout
- 📱 **Responsive Design** with mobile-first approach

## Quick Start

```bash
# Create a new project
npx create-fullstack-app my-app

# Or skip prompts
npx create-fullstack-app my-app --yes

# Navigate and install
cd my-app
npm install

# Set up environment
cp .env.example .env
# Edit .env with your configuration

# Set up database
npm run db:push

# Start development
npm run dev
```

## CLI Development

The CLI source code is in the `cli/` directory:

```
cli/
├── src/
│   └── index.ts           # Main CLI logic
├── template/              # Project template files
├── package.json          # CLI package configuration
└── README.md             # CLI documentation
```

### Setup CLI for development

```bash
# Run the setup script
./setup-cli.sh

# Or manually:
cd cli
npm install
npm run build
```

### Test locally

```bash
# Create test directory
mkdir test-project
cd test-project

# Test the CLI
node ../cli/dist/index.js my-test-app --yes
```

### Publish to npm

```bash
cd cli
npm publish
```

## Template Structure

The `cli/template/` directory contains all the files that get copied to new projects. The CLI processes these files and:

1. Updates `package.json` with the project name and description
2. Creates environment files (`.env` and `.env.example`)
3. Generates a custom README
4. Removes optional features based on user choices
5. Updates dependencies based on selected features

## Features Configuration

Users can choose to include/exclude:

- **Database**: Drizzle ORM + PostgreSQL integration
- **Authentication**: Better Auth with email/password and OAuth
- **S3 Upload**: AWS S3 file upload functionality

The CLI automatically removes unused dependencies and files based on these choices.

## Next Steps

1. Test the CLI thoroughly with different configurations
2. Publish to npm registry
3. Add more template options (different databases, auth providers, etc.)
4. Add automated testing for the CLI