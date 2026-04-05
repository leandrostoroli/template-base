# Full-Stack Next.js Template

This repository contains both the original Next.js template and the CLI tool to generate projects from it.

## 🎯 Quick Start - Use the CLI

```bash
npx create-fullstack-app my-app
```

## 📁 Repository Structure

```
├── cli/                    # Complete CLI tool (self-contained)
│   ├── src/               # CLI source code
│   ├── template/          # Project template files
│   ├── package.json       # CLI package config
│   ├── README.md         # CLI documentation
│   └── ...               # CLI build files and docs
├── src/                   # Original template source code
├── src/db/               # Drizzle ORM schema and client
├── package.json          # Original template package.json
└── ...                   # Original template files
```

## 🛠️ Development

### Working with the CLI

The complete CLI tool is in the `cli/` directory:

```bash
cd cli

# Setup and build
./setup-cli.sh

# Test locally
mkdir test && cd test
node ../dist/index.js my-test-app --yes

# Publish to npm
npm publish
```

See [`cli/README.md`](cli/README.md) for detailed CLI documentation.

### Working with the Template

The root directory contains the original Next.js template that the CLI copies from. You can:

1. **Develop the template** - Make changes to the template files in the root
2. **Update CLI template** - Copy changes to `cli/template/` 
3. **Test locally** - Use the CLI to generate projects

## 🔄 Template Development Workflow

1. Make changes to the template in the root directory
2. Copy updated files to `cli/template/`:
   ```bash
   # Copy specific files
   cp package.json cli/template/
   cp -r src/ cli/template/
   
   # Or use the setup script to rebuild everything
   cd cli && ./setup-cli.sh
   ```
3. Test the CLI with your changes

## 🚀 Features

The generated projects include:

- ⚡ **Next.js 15** with App Router and Turbopack
- 🔐 **Authentication** with Better Auth (Email/Password + OAuth)
- 🗄️ **Database** with Drizzle ORM and PostgreSQL  
- 🎨 **UI Components** with Tailwind CSS and Radix UI
- 📊 **GraphQL API** with GraphQL Yoga
- 📁 **File Upload** with AWS S3 integration (optional)
- 🔧 **TypeScript** throughout
- 📱 **Responsive Design** with mobile-first approach

## 📦 Publishing

The CLI is configured as `create-fullstack-app` for npm:

```bash
cd cli
npm publish
```

Then users can run:
```bash
npx create-fullstack-app my-app
```