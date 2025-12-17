# 📁 Project Structure Guide

## Clean Folder Organization

### `/app` - Next.js App Router

**Pages & Routes:**
- `page.js` - Home page
- `layout.js` - Root layout with providers
- `auth/` - Authentication pages (signin, signup)
- `dashboard/` - Dashboard pages by role
- `courses/` - Course browsing and details
- `admin/` - Admin panel pages
- `api/` - API routes (webhooks, external integrations)

**Server Actions (`/app/actions`):**
- `auth.js` - Authentication operations
- `courses.js` - Course CRUD operations
- `payments.js` - Payment processing
- `admin.js` - Admin operations
- `instructor-courses.js` - Instructor course management
- `student.js` - Student operations

**Components (`/app/components`):**
- App-specific components
- Organized by feature (auth, courses, dashboard)

### `/components` - Shared Components

Reusable components used across the app:
- `admin/` - Admin-specific components
- `home/` - Home page components
- `instructor/` - Instructor dashboard components
- `teach/` - Teaching application components

### `/lib` - Core Libraries

**Configuration:**
- `auth.js` - NextAuth configuration
- `prisma.js` - Prisma client singleton
- `stripe.js` - Stripe client
- `queryClient.js` - TanStack Query setup
- `axios.js` - Axios instance with interceptors

**Utilities (`/lib/utils`):**
- `rbac.js` - Role-based access control
- `security.js` - Security utilities
- `invoicePDF.js` - PDF generation

**Hooks (`/lib/hooks`):**
- `useAuth.js` - Authentication hooks

### `/prisma` - Database

- `schema.prisma` - Database schema definition
- `migrations/` - Migration history (gitignored)

### `/public` - Static Assets

- Images, icons, fonts
- Favicon
- Public files

### `/scripts` - Utility Scripts

- `setup-env.js` - Environment setup helper

### `/docs` - Documentation

- Feature documentation
- Setup guides
- API documentation

## Naming Conventions

### Files
- **Pages**: `page.js` (Next.js convention)
- **Layouts**: `layout.js`
- **Components**: `PascalCase.js`
- **Utilities**: `camelCase.js`
- **Server Actions**: `camelCase.js` with `"use server"`

### Folders
- **Routes**: `kebab-case` (e.g., `my-enrollments`)
- **Components**: `PascalCase` or `kebab-case`
- **Utils**: `camelCase`

## Best Practices

### ✅ Do

- Keep components small and focused
- Use Server Components by default
- Extract reusable logic to utilities
- Group related files in folders
- Use TypeScript for type safety (if migrating)

### ❌ Don't

- Mix server and client code unnecessarily
- Create deeply nested folder structures
- Duplicate code (extract to utilities)
- Put business logic in components
- Commit sensitive data (.env files)

## Scalability Tips

1. **Feature-based organization**: Group related files together
2. **Shared components**: Keep in `/components` root
3. **Server Actions**: One file per domain (auth, courses, etc.)
4. **Utilities**: Centralize in `/lib/utils`
5. **Types**: Consider adding TypeScript gradually

