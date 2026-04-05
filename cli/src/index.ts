#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import inquirer from 'inquirer';
import * as fs from 'fs-extra';
import * as path from 'path';
import { replaceInFile } from 'replace-in-file';
import * as crypto from 'crypto';
import { execSync } from 'child_process';

const program = new Command();

interface ProjectConfig {
  name: string;
  description: string;
  useDatabase: boolean;
  useSupabase: boolean;
  databaseUrl: string;
  useAuth: boolean;
  useS3: boolean;
  awsRegion: string;
  s3BucketName: string;
}

function isSupabaseCLIInstalled(): boolean {
  try {
    execSync('supabase --version', { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

async function createProject(projectName: string, options: any) {
  console.log(chalk.blue.bold('🚀 Creating your full-stack Next.js application...'));

  // Get project configuration
  const config = await getProjectConfig(projectName, options);
  
  const projectPath = path.join(process.cwd(), config.name);
  
  // Check if directory already exists
  if (await fs.pathExists(projectPath)) {
    console.error(chalk.red(`❌ Directory ${config.name} already exists!`));
    process.exit(1);
  }

  const spinner = ora('Creating project structure...').start();

  try {
    // Copy template files
    const templatePath = path.join(__dirname, '../template');
    await fs.copy(templatePath, projectPath);

    spinner.text = 'Configuring project...';
    
    // Update package.json with project name and description
    await updatePackageJson(projectPath, config);
    
    // Configure environment variables
    await createEnvFile(projectPath, config);
    
    // Update README
    await updateReadme(projectPath, config);
    
    // Remove unnecessary files based on config
    await cleanupOptionalFeatures(projectPath, config);
    
    // Make docker.sh executable
    if (config.useDatabase) {
      const dockerScriptPath = path.join(projectPath, 'docker.sh');
      if (await fs.pathExists(dockerScriptPath)) {
        await fs.chmod(dockerScriptPath, '755');
      }
    }
    
    spinner.succeed('Project created successfully!');

    // Install dependencies
    console.log(chalk.blue('\n📦 Installing dependencies...\n'));
    execSync('npm install', { cwd: projectPath, stdio: 'inherit' });
    console.log(chalk.green('\n✅ Dependencies installed!'));

    // Set up Supabase if selected
    if (config.useSupabase) {
      console.log(chalk.blue('\n📦 Setting up Supabase...'));
      try {
        execSync('supabase init', { cwd: projectPath, stdio: 'inherit' });
        console.log(chalk.blue('\n🚀 Starting Supabase (this may take a few minutes on first run)...\n'));
        execSync('supabase start', { cwd: projectPath, stdio: 'inherit', timeout: 300000 });
        console.log(chalk.green('\n✅ Supabase is running!'));
      } catch (error) {
        console.log(chalk.yellow('\n⚠️  Supabase setup failed. You can run it manually later:'));
        console.log(chalk.yellow('  cd ' + config.name));
        console.log(chalk.yellow('  supabase init'));
        console.log(chalk.yellow('  supabase start'));
      }
    }

    // Push database schema
    if (config.useDatabase) {
      console.log(chalk.blue('\n🗄️  Pushing database schema...\n'));
      try {
        execSync('npm run db:push', { cwd: projectPath, stdio: 'inherit' });
        console.log(chalk.green('\n✅ Database schema pushed!'));
      } catch (error) {
        console.log(chalk.yellow('\n⚠️  Database push failed. Make sure your database is running and run:'));
        console.log(chalk.yellow('  cd ' + config.name));
        console.log(chalk.yellow('  npm run db:push'));
      }
    }

    // Show next steps
    showNextSteps(config);
    
  } catch (error) {
    spinner.fail('Failed to create project');
    console.error(chalk.red('Error:'), error);
    process.exit(1);
  }
}

async function getProjectConfig(projectName: string, options: any): Promise<ProjectConfig> {
  // If using --yes flag, use defaults
  const hasSupabase = isSupabaseCLIInstalled();

  if (options.yes) {
    return {
      name: projectName,
      description: 'A full-stack Next.js application',
      useDatabase: true,
      useSupabase: hasSupabase,
      databaseUrl: hasSupabase
        ? 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
        : 'postgresql://localhost:5432/myapp',
      useAuth: true,
      useS3: false,
      awsRegion: 'us-east-1',
      s3BucketName: ''
    };
  }

  const questions = [
    {
      type: 'input',
      name: 'description',
      message: 'Project description:',
      default: 'A full-stack Next.js application'
    },
    {
      type: 'confirm',
      name: 'useDatabase',
      message: 'Include database (Drizzle + PostgreSQL)?',
      default: true
    },
    ...(hasSupabase ? [{
      type: 'confirm' as const,
      name: 'useSupabase',
      message: 'Supabase CLI detected. Use Supabase for local PostgreSQL?',
      default: true,
      when: (answers: any) => answers.useDatabase
    }] : []),
    {
      type: 'input',
      name: 'databaseUrl',
      message: 'Database URL:',
      default: 'postgresql://localhost:5432/myapp',
      when: (answers: any) => answers.useDatabase && !answers.useSupabase
    },
    {
      type: 'confirm',
      name: 'useAuth',
      message: 'Include authentication (Better Auth)?',
      default: true
    },
    {
      type: 'confirm',
      name: 'useS3',
      message: 'Include S3 file upload integration?',
      default: false
    },
    {
      type: 'input',
      name: 'awsRegion',
      message: 'AWS Region:',
      default: 'us-east-1',
      when: (answers: any) => answers.useS3
    },
    {
      type: 'input',
      name: 's3BucketName',
      message: 'S3 Bucket name:',
      when: (answers: any) => answers.useS3
    }
  ];

  const answers = await inquirer.prompt(questions);

  return {
    name: projectName,
    useSupabase: false,
    ...answers,
    databaseUrl: answers.useSupabase
      ? 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
      : answers.databaseUrl,
  };
}

async function updatePackageJson(projectPath: string, config: ProjectConfig) {
  const packageJsonPath = path.join(projectPath, 'package.json');
  const packageJson = await fs.readJson(packageJsonPath);
  
  packageJson.name = config.name;
  packageJson.description = config.description;
  packageJson.version = '0.1.0';
  
  await fs.writeJson(packageJsonPath, packageJson, { spaces: 2 });
}

async function createEnvFile(projectPath: string, config: ProjectConfig) {
  // Generate a secure BETTER_AUTH_SECRET (32 bytes = 44 characters in base64)
  const authSecret = crypto.randomBytes(32).toString('base64');
  
  const envContent = [
    '# Docker Configuration (for docker-compose)',
    'PROJECT_NAME="' + config.name + '"',
    'POSTGRES_USER="postgres"',
    'POSTGRES_PASSWORD="postgres"',
    'POSTGRES_DB="' + config.name + '"',
    '',
    '# Database',
    config.useDatabase ? `DATABASE_URL="${config.databaseUrl}"` : '# DATABASE_URL="postgresql://localhost:5432/myapp"',
    '',
    '# Authentication',
    config.useAuth ? `BETTER_AUTH_SECRET="${authSecret}"` : '# BETTER_AUTH_SECRET="your-secret-key-here"',
    config.useAuth ? 'BETTER_AUTH_URL="http://localhost:3000"' : '# BETTER_AUTH_URL="http://localhost:3000"',
    config.useAuth ? '# GITHUB_CLIENT_ID=""' : '',
    config.useAuth ? '# GITHUB_CLIENT_SECRET=""' : '',
    config.useAuth ? '# GOOGLE_CLIENT_ID=""' : '',
    config.useAuth ? '# GOOGLE_CLIENT_SECRET=""' : '',
    '',
    '# AWS S3 (optional)',
    config.useS3 ? `AWS_REGION="${config.awsRegion}"` : '# AWS_REGION="us-east-1"',
    config.useS3 ? `S3_BUCKET_NAME="${config.s3BucketName}"` : '# S3_BUCKET_NAME=""',
    config.useS3 ? '# AWS_ACCESS_KEY_ID=""' : '',
    config.useS3 ? '# AWS_SECRET_ACCESS_KEY=""' : '',
    ''
  ].join('\n');

  await fs.writeFile(path.join(projectPath, '.env'), envContent);
  await fs.writeFile(path.join(projectPath, '.env.example'), envContent.replace(/="[^"]*"/g, '=""'));
}

async function updateReadme(projectPath: string, config: ProjectConfig) {
  const readmeContent = `# ${config.name}

${config.description}

## Features

- ⚡ **Next.js 15** with App Router and Turbopack
- 🔐 **Authentication** with Better Auth (Email/Password + OAuth)${config.useDatabase ? '\n- 🗄️ **Database** with Drizzle ORM and PostgreSQL' : ''}
- 🎨 **UI Components** with Tailwind CSS and Radix UI
- 📊 **GraphQL API** with GraphQL Yoga${config.useS3 ? '\n- 📁 **File Upload** with AWS S3 integration' : ''}
- 🐳 **Docker** support for local development
- 🔧 **TypeScript** throughout
- 📱 **Responsive Design** with mobile-first approach

## Getting Started

### Quick Start with Docker (Recommended)

1. Install dependencies:
\`\`\`bash
npm install
\`\`\`

2. Set up your environment variables:
\`\`\`bash
cp .env.example .env
\`\`\`
The \`.env\` file is already configured with default values for Docker.${config.useDatabase ? `

3. Start PostgreSQL with Docker:
\`\`\`bash
chmod +x docker.sh
./docker.sh start
\`\`\`

4. Set up the database:
\`\`\`bash
npm run db:push
\`\`\`` : ''}

5. Run the development server:
\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
${config.useDatabase ? `
### Docker Commands

The project includes a \`docker.sh\` script for easy Docker management:

\`\`\`bash
./docker.sh start    # Start PostgreSQL
./docker.sh stop     # Stop services
./docker.sh restart  # Restart services
./docker.sh logs     # View logs
./docker.sh status   # Check service status
./docker.sh psql     # Connect to PostgreSQL CLI
./docker.sh reset    # Reset all data (WARNING: deletes everything)
\`\`\`

Or use docker-compose directly:

\`\`\`bash
docker-compose up -d      # Start services
docker-compose down       # Stop services
docker-compose logs -f    # View logs
\`\`\`
` : ''}
## Project Structure

- \`/src/app\` - Next.js App Router pages and API routes
- \`/src/components\` - Reusable React components
- \`/src/lib\` - Utility functions and configurations${config.useDatabase ? '\n- `/src/db` - Drizzle ORM schema and database client' : ''}
- \`/src/hooks\` - Custom React hooks
- \`/src/types\` - TypeScript type definitions${config.useDatabase ? '\n- `docker-compose.yml` - Docker services configuration\n- `docker.sh` - Docker management script' : ''}

## Environment Variables

Check \`.env.example\` for all required environment variables.

## Deploy

The easiest way to deploy your Next.js app is to use [Vercel](https://vercel.com/).

---

Created with [create-fullstack-app](https://www.npmjs.com/package/create-fullstack-app)
`;

  await fs.writeFile(path.join(projectPath, 'README.md'), readmeContent);
}

async function cleanupOptionalFeatures(projectPath: string, config: ProjectConfig) {
  // Remove database-related files if not using database
  if (!config.useDatabase) {
    await fs.remove(path.join(projectPath, 'src/db'));
    await fs.remove(path.join(projectPath, 'drizzle.config.ts'));

    // Update package.json to remove Drizzle dependencies
    const packageJsonPath = path.join(projectPath, 'package.json');
    const packageJson = await fs.readJson(packageJsonPath);
    if (packageJson.dependencies) {
      delete packageJson.dependencies['drizzle-orm'];
      delete packageJson.dependencies['pg'];
    }
    if (packageJson.devDependencies) {
      delete packageJson.devDependencies['drizzle-kit'];
      delete packageJson.devDependencies['@types/pg'];
    }
    // Remove db scripts
    if (packageJson.scripts) {
      delete packageJson.scripts['db:generate'];
      delete packageJson.scripts['db:migrate'];
      delete packageJson.scripts['db:push'];
      delete packageJson.scripts['db:studio'];
    }
    await fs.writeJson(packageJsonPath, packageJson, { spaces: 2 });
  }

  // Remove auth-related files if not using auth
  if (!config.useAuth) {
    await fs.remove(path.join(projectPath, 'src/lib/auth.ts'));
    await fs.remove(path.join(projectPath, 'src/lib/auth-client.ts'));
    await fs.remove(path.join(projectPath, 'src/app/(auth)'));
    await fs.remove(path.join(projectPath, 'src/app/api/auth'));
    await fs.remove(path.join(projectPath, 'src/components/login-form.tsx'));
    await fs.remove(path.join(projectPath, 'src/components/signup-form.tsx'));
    await fs.remove(path.join(projectPath, 'middleware.ts'));
    
    // Update package.json to remove auth dependencies
    const packageJsonPath = path.join(projectPath, 'package.json');
    const packageJson = await fs.readJson(packageJsonPath);
    if (packageJson.dependencies) {
      delete packageJson.dependencies['better-auth'];
    }
    if (packageJson.devDependencies) {
      delete packageJson.devDependencies['@better-auth/cli'];
    }
    await fs.writeJson(packageJsonPath, packageJson, { spaces: 2 });
  }

  // Remove S3-related files if not using S3
  if (!config.useS3) {
    await fs.remove(path.join(projectPath, 'src/lib/s3.ts'));
    await fs.remove(path.join(projectPath, 'src/hooks/useS3Upload.ts'));
    await fs.remove(path.join(projectPath, 'src/hooks/useS3Preview.ts'));
    await fs.remove(path.join(projectPath, 'src/app/api/s3'));
    
    // Update package.json to remove S3 dependencies
    const packageJsonPath = path.join(projectPath, 'package.json');
    const packageJson = await fs.readJson(packageJsonPath);
    if (packageJson.dependencies) {
      delete packageJson.dependencies['@aws-sdk/client-s3'];
      delete packageJson.dependencies['@aws-sdk/s3-request-presigner'];
    }
    await fs.writeJson(packageJsonPath, packageJson, { spaces: 2 });
  }
}

function showNextSteps(config: ProjectConfig) {
  console.log('\n' + chalk.green.bold('✅ Your project is ready!'));
  console.log('\n' + chalk.yellow.bold('Get started:'));
  console.log(`  cd ${config.name}`);
  console.log('  npm run dev');
  console.log('\n' + chalk.blue('Happy coding! 🚀'));
}

program
  .name('create-fullstack-app')
  .description('Create a full-stack Next.js application')
  .version('1.0.0')
  .argument('<project-name>', 'Name of the project')
  .option('-y, --yes', 'Skip prompts and use defaults')
  .action(createProject);

program.parse();