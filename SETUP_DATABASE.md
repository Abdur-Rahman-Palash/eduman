# Database Setup Guide

## Quick Setup Steps

### 1. Create Environment File

Create a `.env` file in the root directory with the following variables:

```env
# Database Connection
DATABASE_URL="postgresql://user:password@host:5432/database?sslmode=require"

# NextAuth Configuration
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-minimum-32-characters-long"

# OAuth Providers (Optional)
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
GITHUB_ID=""
GITHUB_SECRET=""
```

### 2. Get a Database

#### Option A: Neon (Recommended - Free Tier Available)
1. Go to https://neon.tech
2. Sign up for a free account
3. Create a new project
4. Copy the connection string from the dashboard
5. Paste it as `DATABASE_URL` in your `.env` file

#### Option B: Supabase (Free Tier Available)
1. Go to https://supabase.com
2. Create a new project
3. Go to Settings > Database
4. Copy the connection string
5. Paste it as `DATABASE_URL` in your `.env` file

#### Option C: Local PostgreSQL
1. Install PostgreSQL locally
2. Create a database: `createdb eduman`
3. Use connection string: `postgresql://postgres:password@localhost:5432/eduman`

### 3. Generate NextAuth Secret

Run this command to generate a secure secret:

```bash
# On Windows (PowerShell)
[Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes([System.Guid]::NewGuid().ToString() + [System.Guid]::NewGuid().ToString()))

# On Mac/Linux
openssl rand -base64 32
```

Or use an online generator: https://generate-secret.vercel.app/32

### 4. Run Database Migrations

After setting up your `.env` file, run:

```bash
# Generate Prisma Client
npx prisma generate

# Run migrations to create tables
npx prisma migrate dev --name init

# (Optional) View your database in Prisma Studio
npx prisma studio
```

### 5. Verify Setup

1. Start your development server: `npm run dev`
2. Try to register a new user
3. Check Prisma Studio to see if the user was created: `npx prisma studio`

## Troubleshooting

### "Failed to register user" Error

1. **Check DATABASE_URL**: Make sure it's correctly formatted
2. **Check database connection**: Ensure your database server is running
3. **Run migrations**: Make sure you've run `npx prisma migrate dev`
4. **Check Prisma Client**: Run `npx prisma generate`

### Common Issues

- **Connection timeout**: Check if your database allows connections from your IP
- **SSL required**: Add `?sslmode=require` to your DATABASE_URL
- **Wrong credentials**: Double-check username and password in DATABASE_URL

## Example .env File

```env
# Database (Neon example)
DATABASE_URL="postgresql://username:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6"

# Google OAuth (Optional)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# GitHub OAuth (Optional)
GITHUB_ID="your-github-client-id"
GITHUB_SECRET="your-github-client-secret"
```

## Need Help?

If you're still having issues:
1. Check the console logs for specific error messages
2. Verify your DATABASE_URL format
3. Make sure Prisma migrations have run successfully
4. Check that your database server is accessible

