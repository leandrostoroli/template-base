#!/bin/bash

# Setup script for create-fullstack-app CLI

echo "🚀 Setting up create-fullstack-app CLI..."

# Check if we're in the cli directory or root
if [[ $(basename "$PWD") == "cli" ]]; then
    echo "📁 Running from cli directory"
    ROOT_DIR=".."
else
    echo "📁 Running from root directory"
    ROOT_DIR="."
    cd cli
fi

# Update template with latest files from root
echo "📋 Updating template files from root directory..."
rm -rf template/*

# Copy core files
cp "$ROOT_DIR/package.json" template/
cp "$ROOT_DIR/tsconfig.json" template/
cp "$ROOT_DIR/next.config.ts" template/
cp "$ROOT_DIR/next-env.d.ts" template/
cp "$ROOT_DIR/components.json" template/
cp "$ROOT_DIR/middleware.ts" template/
cp "$ROOT_DIR/postcss.config.mjs" template/
cp "$ROOT_DIR/.env.example" template/ 2>/dev/null || true

# Copy directories
cp -r "$ROOT_DIR/src" template/
# Drizzle config is inside src/ and at root level (copied with cp above)
cp -r "$ROOT_DIR/public" template/

# Create template-specific files
cat > template/.gitignore << 'EOF'
# See https://help.github.com/articles/ignoring-files/ for more about ignoring files.

# dependencies
/node_modules
/.pnp
.pnp.js

# testing
/coverage

# next.js
/.next/
/out/

# production
/build

# misc
.DS_Store
*.pem

# debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# env files
.env
.env.*
!.env.example

# vercel
.vercel

# typescript
*.tsbuildinfo
next-env.d.ts

# drizzle
/drizzle

# supabase local
supabase/.temp/

# IDE
.vscode
.idea
EOF

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Build the CLI
echo "🔨 Building CLI..."
npm run build

# Make the CLI executable
chmod +x dist/index.js

echo "✅ CLI setup complete!"
echo ""
echo "🧪 Test the CLI locally:"
echo "  mkdir test-project && cd test-project"
echo "  node ../dist/index.js my-app --yes"
echo ""
echo "📦 To publish to npm:"
echo "  npm publish"
echo ""
echo "🎉 Happy coding!"