# 🏗️ Architecture Documentation

## Project Structure

```
eduman/
├── app/                          # Next.js App Router
│   ├── actions/                 # Server Actions (API-less data mutations)
│   │   ├── admin.js            # Admin operations
│   │   ├── auth.js             # Authentication
│   │   ├── courses.js          # Course management
│   │   ├── instructor-courses.js
│   │   ├── payments.js         # Payment processing
│   │   └── student.js          # Student operations
│   ├── admin/                   # Admin dashboard pages
│   ├── api/                     # API routes (REST endpoints)
│   │   ├── auth/               # NextAuth routes
│   │   └── orders/             # Order API
│   ├── auth/                    # Authentication pages
│   ├── components/              # React components (app-specific)
│   ├── courses/                 # Course pages
│   ├── dashboard/               # Dashboard pages
│   │   ├── instructor/         # Instructor dashboard
│   │   └── student/             # Student dashboard
│   └── layout.js               # Root layout
├── components/                   # Shared components
│   ├── admin/
│   ├── home/
│   └── instructor/
├── lib/                          # Utility libraries
│   ├── auth.js                 # NextAuth configuration
│   ├── prisma.js               # Prisma client singleton
│   ├── stripe.js               # Stripe client
│   ├── utils/                  # Utility functions
│   │   ├── invoicePDF.js      # PDF generation
│   │   ├── rbac.js            # Role-based access control
│   │   └── security.js        # Security utilities
│   └── hooks/                  # Custom React hooks
├── prisma/
│   └── schema.prisma           # Database schema
├── public/                      # Static assets
├── middleware.js               # Route protection middleware
└── vercel.json                  # Vercel configuration
```

## Database Schema Architecture

### Core Models

1. **User** - Central user model with role-based access
2. **Course** - Course content and metadata
3. **Enrollment** - Student-course relationships
4. **Payment** - Transaction records
5. **Subscription** - Recurring subscriptions

### Relationship Patterns

- **One-to-Many**: User → Courses, Course → Modules
- **Many-to-Many**: User ↔ Courses (via Enrollment)
- **Cascade Deletes**: Ensures data integrity

### Indexing Strategy

- Primary keys: Auto-indexed
- Foreign keys: Indexed for joins
- Search fields: Email, slug, status
- Composite indexes: userId + courseId

## Security Architecture

### Authentication Flow

```
1. User submits credentials
   ↓
2. Server Action validates (auth.js)
   ↓
3. NextAuth creates JWT session
   ↓
4. Middleware validates on each request
   ↓
5. Server Actions verify role before execution
```

### Authorization Layers

1. **Middleware** - Route-level protection
2. **Layout Components** - Page-level checks
3. **Server Actions** - Function-level verification
4. **RBAC Utils** - Centralized permission logic

### Security Measures

- ✅ Password hashing (bcryptjs)
- ✅ JWT session tokens
- ✅ CSRF protection (NextAuth)
- ✅ SQL injection prevention (Prisma)
- ✅ XSS protection (React escaping)
- ✅ Rate limiting utilities
- ✅ Input sanitization

## API Architecture

### Server Actions Pattern

All data mutations use Server Actions (no REST API needed):

```javascript
"use server"
export async function createCourse(data) {
  // 1. Verify authentication
  // 2. Check authorization
  // 3. Validate input
  // 4. Perform operation
  // 5. Return result
}
```

### API Routes

Only used for:
- NextAuth callbacks
- Webhook endpoints (Stripe)
- External integrations

## Scalability Considerations

### Database

- Connection pooling (Neon/Supabase)
- Indexed queries
- Efficient relationships
- Soft deletes (deletedAt)

### Caching Strategy

- TanStack Query for client-side caching
- Next.js automatic static optimization
- Vercel Edge Network (CDN)

### Performance Optimizations

- Server Components (default)
- Client Components (only when needed)
- Code splitting (automatic)
- Image optimization (Next.js Image)

## Deployment Architecture

### Vercel Deployment

```
GitHub Repository
    ↓
Vercel Build
    ↓
Edge Network (CDN)
    ↓
Serverless Functions
    ↓
PostgreSQL Database
```

### Environment Configuration

- Development: `.env.local`
- Production: Vercel Environment Variables
- Staging: Separate Vercel project

## Monitoring & Observability

### Logging

- Console logs (development)
- Vercel Logs (production)
- Error boundaries (React)

### Metrics

- Vercel Analytics
- Database query performance
- API response times

## Future Enhancements

- [ ] Redis for session storage
- [ ] CDN for media files
- [ ] Background job processing
- [ ] Real-time notifications (WebSockets)
- [ ] Advanced analytics dashboard

