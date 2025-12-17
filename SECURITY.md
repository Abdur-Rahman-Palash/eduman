# 🔐 Security Documentation

## Security Architecture

### Authentication

- **NextAuth.js**: Industry-standard authentication
- **JWT Sessions**: Secure token-based sessions
- **Password Hashing**: bcryptjs with salt rounds (12)
- **OAuth Support**: Google, GitHub (secure provider integration)

### Authorization

**Multi-Layer Protection:**

1. **Middleware** (`middleware.js`)
   - Route-level protection
   - Role-based access control
   - Automatic redirects for unauthorized users

2. **Server Actions**
   - Function-level authorization checks
   - User ID verification
   - Role verification before operations

3. **Layout Components**
   - Page-level access control
   - Server-side session verification

4. **RBAC Utilities** (`lib/utils/rbac.js`)
   - Centralized permission logic
   - Consistent authorization patterns

### Role-Based Access Control (RBAC)

**Roles Hierarchy:**
```
SUPER_ADMIN (Level 4)
    ↓
ADMIN (Level 3)
    ↓
INSTRUCTOR (Level 2)
    ↓
STUDENT (Level 1)
```

**Permission Matrix:**

| Resource | STUDENT | INSTRUCTOR | ADMIN | SUPER_ADMIN |
|----------|---------|------------|-------|-------------|
| View Courses | ✅ | ✅ | ✅ | ✅ |
| Enroll in Courses | ✅ | ✅ | ✅ | ✅ |
| Create Courses | ❌ | ✅ | ✅ | ✅ |
| Edit Own Courses | ❌ | ✅ | ✅ | ✅ |
| Edit Any Course | ❌ | ❌ | ✅ | ✅ |
| Delete Courses | ❌ | ❌ | ✅ | ✅ |
| View Users | ❌ | ❌ | ✅ | ✅ |
| Change Roles | ❌ | ❌ | ✅ | ✅ |
| Approve Instructors | ❌ | ❌ | ✅ | ✅ |

### Input Validation & Sanitization

**Client-Side:**
- React Hook Form with Zod validation
- Real-time error feedback
- Type checking

**Server-Side:**
- Prisma schema validation
- Custom validation utilities (`lib/utils/security.js`)
- Input sanitization
- SQL injection prevention (Prisma ORM)

### Data Protection

**Database:**
- Parameterized queries (Prisma)
- Connection encryption (SSL required)
- Soft deletes (deletedAt fields)
- Cascade deletes for data integrity

**Sessions:**
- JWT tokens with expiration
- Secure HTTP-only cookies (NextAuth)
- CSRF protection built-in

**Passwords:**
- Never stored in plain text
- bcryptjs hashing
- Minimum 8 characters enforced

### API Security

**Server Actions:**
- "use server" directive
- Automatic CSRF protection
- Server-side only execution

**API Routes:**
- Authentication required
- Rate limiting utilities
- Input validation
- Error handling without exposing internals

### Environment Variables

**Required:**
- `DATABASE_URL` - Encrypted connection string
- `NEXTAUTH_SECRET` - 32+ character random string
- `NEXTAUTH_URL` - Application URL

**Sensitive:**
- Never commit `.env` files
- Use Vercel Environment Variables in production
- Rotate secrets regularly

### Security Headers

Configured in `vercel.json`:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
- `Referrer-Policy: strict-origin-when-cross-origin`

### Rate Limiting

Utility functions in `lib/utils/security.js`:
- In-memory rate limiting (development)
- Redis recommended for production
- Configurable limits per endpoint

### Best Practices

✅ **Do:**
- Always verify user authentication
- Check authorization before operations
- Validate and sanitize all inputs
- Use parameterized queries (Prisma)
- Log security events
- Keep dependencies updated

❌ **Don't:**
- Expose sensitive data in errors
- Trust client-side validation alone
- Store secrets in code
- Use weak passwords
- Skip authorization checks
- Allow SQL injection vulnerabilities

## Security Checklist

- [x] Password hashing implemented
- [x] JWT session management
- [x] Role-based access control
- [x] Route protection middleware
- [x] Input validation & sanitization
- [x] SQL injection prevention (Prisma)
- [x] CSRF protection (NextAuth)
- [x] Secure headers configured
- [x] Environment variable security
- [x] Error handling without data leaks

## Incident Response

1. **Detect**: Monitor logs and errors
2. **Assess**: Determine severity
3. **Contain**: Revoke access if needed
4. **Remediate**: Fix vulnerability
5. **Document**: Update security docs

## Compliance

- GDPR-ready (user data management)
- Data retention policies
- User consent mechanisms
- Right to deletion support

