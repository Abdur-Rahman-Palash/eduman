#!/usr/bin/env node

/**
 * Setup script to help configure environment variables
 * Run: node scripts/setup-env.js
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const envPath = path.join(process.cwd(), '.env');
const envExamplePath = path.join(process.cwd(), '.env.example');

// Generate a random secret for NextAuth
function generateSecret(length = 32) {
  return crypto.randomBytes(length).toString('base64');
}

// Check if .env exists
const envExists = fs.existsSync(envPath);

console.log('🔧 Environment Setup Helper\n');

if (envExists) {
  console.log('✅ .env file already exists');
  console.log('📝 Current DATABASE_URL status:');
  
  try {
    const envContent = fs.readFileSync(envPath, 'utf8');
    const dbUrlMatch = envContent.match(/DATABASE_URL=["']?([^"'\n]+)["']?/);
    
    if (dbUrlMatch) {
      const dbUrl = dbUrlMatch[1];
      if (dbUrl.includes('localhost') || dbUrl.includes('user:password') || dbUrl.includes('xxx')) {
        console.log('⚠️  DATABASE_URL appears to be a placeholder');
        console.log('   Please update it with a real database connection string\n');
      } else {
        console.log('✅ DATABASE_URL is configured');
        console.log(`   Database: ${dbUrl.split('@')[1]?.split('/')[1] || 'Unknown'}\n`);
      }
    } else {
      console.log('❌ DATABASE_URL not found in .env file\n');
    }
  } catch (error) {
    console.log('⚠️  Could not read .env file\n');
  }
} else {
  console.log('📄 Creating .env file...\n');
}

// Create .env.example if it doesn't exist
if (!fs.existsSync(envExamplePath)) {
  const exampleContent = `# Database Connection
# Get a free database from: https://neon.tech or https://supabase.com
DATABASE_URL="postgresql://user:password@host:5432/database?sslmode=require"

# NextAuth Configuration
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="${generateSecret()}"

# OAuth Providers (Optional)
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
GITHUB_ID=""
GITHUB_SECRET=""

# Stripe (Optional)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=""
STRIPE_SECRET_KEY=""
STRIPE_WEBHOOK_SECRET=""
`;

  fs.writeFileSync(envExamplePath, exampleContent);
  console.log('✅ Created .env.example file');
}

console.log('\n📋 Next Steps:');
console.log('1. Get a free database from Neon (https://neon.tech) or Supabase (https://supabase.com)');
console.log('2. Copy the connection string and update DATABASE_URL in your .env file');
console.log('3. Generate NextAuth secret (if not set):');
console.log(`   NEXTAUTH_SECRET="${generateSecret()}"`);
console.log('4. Run database migrations:');
console.log('   npx prisma migrate dev');
console.log('5. Start the development server:');
console.log('   npm run dev\n');

