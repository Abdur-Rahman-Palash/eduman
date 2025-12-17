# Instructor Dashboard - Complete Documentation

## Overview
The Instructor Dashboard provides comprehensive course management where instructors can:
- Create and manage courses
- View course details and analytics
- Create assignments
- Manage student enrollments
- View student feedback
- Update profile

---

## Dashboard Routes & Pages

### 1. Dashboard Layout (`/app/dashboard/instructor/layout.js`)
**Protected Route:** Requires authentication with INSTRUCTOR, ADMIN, or SUPER_ADMIN role

**Features:**
- Sticky header with instructor info
- Sidebar navigation (hidden on mobile)
- Quick stats display
- Responsive design

**Navigation Items:**
- 📚 My Courses
- ➕ Add Course
- 👤 Profile
- ⚙️ Settings

---

### 2. Add Course (`/dashboard/instructor/add-course`)
**Type:** Client Component

**Form Fields:**
- **Course Title** (required) - Name of the course
- **Instructor Name** (read-only) - Auto-filled from profile
- **Instructor Email** (read-only) - Auto-filled from profile
- **Price** - Course price in USD (0 for free)
- **Category** - Select from 10 predefined categories
- **Description** (required) - Full course description
- **Course Image** - Optional image upload with preview

**Features:**
- Image upload with preview
- Form validation
- Price input (non-negative)
- Category dropdown selector
- Course status info banner
- Cancel and Create buttons

**On Submit:**
- Validates all required fields
- Generates URL slug from title
- Creates course with DRAFT status
- Redirects to My Courses page

---

### 3. My Courses (`/dashboard/instructor/my-courses`)
**Type:** Server Component

**Displays:**
- Grid of course cards (3 per row on desktop)
- Empty state when no courses

**Card Information:**
- Course image (if available)
- Course title
- **Price** (displayed prominently)
- **Status** badge (DRAFT, PUBLISHED, ARCHIVED)
- Student count
- Module count
- **Action Buttons:**
  - ✓ See Details (only enabled if PUBLISHED)
  - Update (edit course)
  - Delete (with confirmation)

**Card Layout:**
```
┌────────────────────┐
│  Course Image      │
├────────────────────┤
│ Course Title       │
│ Price: $49.99      │
│ [Status Badge]     │
│ 👥 25 students     │
│ 📚 5 modules       │
├────────────────────┤
│ [See Details*]     │
│ [Update] [Delete]  │
└────────────────────┘
```

---

### 4. Course Details (`/dashboard/instructor/my-courses/[id]`)
**Type:** Client Component
**Route Param:** `id` = course ID

**Displays:**

#### Class Progress Cards (4-column grid)
- **Total Enrollments** - Number of students enrolled
- **Total Assignments** - Count of all assignments created
- **Total Submissions** - Count of all student submissions
- **Average Rating** - Course rating from reviews

#### Course Information Section
- Full description
- Status badge
- Price
- Quick links to edit course and view as student

#### Modules & Lessons Section
- Collapsible modules with lesson details
- Assignment count per lesson
- **"+ Add Assignment" button** for each lesson
- Lists existing assignments in each lesson

#### Student Feedback Section
- Student reviews with ratings
- Student profile pictures
- Star rating display
- Review comments

---

## Server Actions (`app/actions/instructor-courses.js`)

### Get Instructor Courses
```javascript
getInstructorCourses()
// Returns: Array of instructor's courses with enrollment and module counts
// Check: Verifies user is instructor
```

### Get Course Details
```javascript
getInstructorCourseDetails(courseId)
// Returns: Full course with modules, lessons, enrollments, stats
// Stats Include:
//   - totalEnrollments
//   - totalAssignments
//   - totalSubmissions
//   - totalModules
//   - averageRating
//   - feedbackCount
```

### Create Course
```javascript
createCourse(courseData)
// Parameters:
//   - title (required)
//   - price (default 0)
//   - description (required)
//   - image (optional)
//   - category (required)
// Creates: Course with DRAFT status
// Generates: URL slug from title
```

### Update Course
```javascript
updateCourse(courseId, courseData)
// Updates: Course fields (title, price, description, etc.)
// Check: Verifies instructor owns course
```

### Delete Course
```javascript
deleteCourse(courseId)
// Deletes: Course and all related data
// Validation: Cannot delete if students are enrolled
```

### Create Assignment
```javascript
createAssignment(lessonId, assignmentData)
// Parameters:
//   - title (required)
//   - description (optional)
//   - dueDate (optional)
// Creates: Assignment in the lesson
// Updates: Course assignment count
```

### Get Course Enrollments
```javascript
getCourseEnrollments(courseId)
// Returns: All students enrolled with progress data
// Includes: Student name, email, image
```

### Get Course Feedback
```javascript
getCourseFeedback(courseId)
// Returns: All student reviews and ratings
// Includes: Student profile info, rating, comment
```

---

## Components

### CourseCardActions (`components/instructor/CourseCardActions.js`)
**Type:** Client Component

**Props:**
- `courseId` - Course identifier
- `status` - Course status (DRAFT, PUBLISHED, etc.)

**Features:**
- See Details button (disabled if not published)
- Update button (edit course)
- Delete button (with confirmation)

---

### ClassProgressCards (`components/instructor/ClassProgressCards.js`)
**Type:** Server Component

**Props:**
- `stats` - Object with totalEnrollments, totalAssignments, totalSubmissions, averageRating

**Displays:**
- 4-column card grid with emoji icons
- Large stat numbers
- Color-coded by stat type

---

### CreateAssignmentModal (`components/instructor/CreateAssignmentModal.js`)
**Type:** Client Component (Modal)

**Props:**
- `lessonId` - Lesson to add assignment to
- `onClose` - Callback when modal closes
- `onSuccess` - Callback after successful creation

**Fields:**
- **Title** (required) - Assignment name
- **Description** (optional) - Assignment details
- **Due Date** (optional) - Deadline for submission

**Features:**
- Form validation
- Error handling
- Create and Cancel buttons
- Auto-closes on success

---

## Database Models Used

### Course
```prisma
model Course {
  id                  String
  title               String
  slug                String              @unique
  description         String
  instructorId        String
  image               String?
  price               Int                 // in cents
  category            String
  status              CourseStatus        // DRAFT, PUBLISHED, ARCHIVED
  enrollmentCount     Int
  rating              Float?
  ratingCount         Int
  
  instructor          User
  modules             CourseModule[]
  enrollments         Enrollment[]
  feedback            CourseFeedback[]
  // ... relations
}
```

### CourseModule
```prisma
model CourseModule {
  id          String
  courseId    String
  title       String
  order       Int
  
  course      Course
  lessons     Lesson[]
}
```

### Lesson
```prisma
model Lesson {
  id        String
  moduleId  String
  title     String
  order     Int
  
  module    CourseModule
  assignments Assignment[]
}
```

### Assignment
```prisma
model Assignment {
  id          String
  lessonId    String
  title       String
  description String?
  dueDate     DateTime?
  
  lesson      Lesson
  submissions AssignmentSubmission[]
}
```

### AssignmentSubmission
```prisma
model AssignmentSubmission {
  id              String
  assignmentId    String
  userId          String
  content         String
  status          String              // PENDING, GRADED
  feedback        String?
  submittedAt     DateTime
  
  assignment      Assignment
}
```

### CourseFeedback
```prisma
model CourseFeedback {
  id        String
  courseId  String
  userId    String
  rating    Int                     // 1-5
  comment   String
  
  course    Course
  user      User
}
```

---

## Workflow Diagrams

### Create Course Flow
```
Click "Add Course"
    ↓
Fill Form:
- Title
- Price
- Description
- Image
- Category
    ↓
Click "Create Course"
    ↓
Server Validation
- Title required ✓
- Description required ✓
- Price ≥ 0 ✓
- Category valid ✓
    ↓
Generate Slug from Title
Check Slug Uniqueness
    ↓
Create Course in DB
Status: DRAFT
    ↓
Redirect to My Courses
```

### Add Assignment Flow
```
Course Details Page
    ↓
[Click "+ Add Assignment" on Lesson]
    ↓
CreateAssignmentModal Opens
    ↓
Fill Form:
- Title (required)
- Description (optional)
- Due Date (optional)
    ↓
Click "Create Assignment"
    ↓
Server Validation
- Title required ✓
    ↓
Create Assignment in DB
Verify Instructor Owns Course
    ↓
Increment Assignment Count
    ↓
Success Message
Modal Closes
Page Refreshes
```

### View Student Feedback Flow
```
Course Details Page
    ↓
Scroll to "Student Feedback" Section
    ↓
Display Reviews Grid:
- Student name + avatar
- Star rating
- Review comment
- Student can update review
```

---

## Key Features

✅ **Course Management**
- Create courses with full details
- Update course information
- Delete courses (if no enrollments)
- Automatic slug generation
- Status tracking (DRAFT/PUBLISHED/ARCHIVED)

✅ **Course Analytics**
- Track total enrollments
- Count assignments created
- Track submissions received
- Calculate average ratings

✅ **Assignment Creation**
- Create assignments in lessons
- Set optional deadlines
- Add descriptions
- Auto-increment assignment count

✅ **Student Management**
- View enrolled students
- See student progress
- Track submissions

✅ **Feedback Management**
- View all student reviews
- Display star ratings (1-5)
- Show review comments
- Monitor course ratings

✅ **Access Control**
- Only published courses can view details
- Only course owner can edit
- Student enrollment check
- Role-based permissions

---

## Styling

All components use:
- **Tailwind CSS** for styling
- **Consistent colors:**
  - Primary: Blue (600, 700 for states)
  - Success: Green (course published, submissions)
  - Warning: Yellow (draft status, pending)
  - Danger: Red (delete actions)
- **Consistent spacing:** 6-unit Tailwind spacing
- **Responsive design:** Mobile-first approach
- **Icons:** Emoji for visual appeal

---

## Testing Checklist

- [ ] Navigate to /dashboard/instructor without auth → redirect to signin
- [ ] View /dashboard/instructor/my-courses → shows courses or empty state
- [ ] Click "Add Course" → form displays
- [ ] Fill course form → validate all required fields
- [ ] Submit course → redirects to My Courses, course appears
- [ ] Click "See Details" on unpublished course → disabled
- [ ] Click "See Details" on published course → shows details page
- [ ] View course details → displays progress cards, modules, feedback
- [ ] Click "+ Add Assignment" → modal opens
- [ ] Create assignment → saves to DB, appears in lesson
- [ ] Check assignment count → increments correctly
- [ ] View student feedback → displays all reviews with ratings
- [ ] Click "Update" on course → edit page opens
- [ ] Click "Delete" on course → confirmation dialog
- [ ] Confirm delete → course deleted, redirects to My Courses
- [ ] View profile page → shows instructor info and stats

---

## Future Enhancements

- [ ] Course preview/publish workflow
- [ ] Assignment grading interface
- [ ] Student submission viewer
- [ ] Certificate management
- [ ] Batch student import
- [ ] Video upload and management
- [ ] Discussion forum moderation
- [ ] Course analytics dashboard
- [ ] Student communication tools
- [ ] Certificate templates
- [ ] Course completion tracking
- [ ] Announcement system
