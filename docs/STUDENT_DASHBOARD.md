# Student Dashboard - Complete Documentation

## Overview
The Student Dashboard provides a comprehensive learning management experience where students can:
- View enrolled courses
- Access and submit assignments
- Leave course reviews (Teaching Evaluation Report)
- Manage profile information

---

## Dashboard Routes & Pages

### 1. Dashboard Layout (`/app/dashboard/student/layout.js`)
**Protected Route:** Requires authentication with STUDENT role

**Features:**
- Sticky header with user info
- Sidebar navigation (hidden on mobile)
- Quick stats display
- Responsive design with mobile support

**Navigation Items:**
- 📚 My Enrolled Courses
- ⭐ Reviews
- 👤 Profile
- ⚙️ Settings

---

### 2. My Enrolled Courses (`/dashboard/student/my-enrollments`)
**Type:** Server Component

**Displays:**
- Card grid of all enrolled courses (max 3 per row)
- Course image, title, instructor name
- Course price (if paid)
- Progress bar (0% initial)
- Continue button linking to course details
- Status badge (In Progress / Completed)

**Features:**
- Empty state when no courses enrolled
- Link to browse courses when empty
- Hover effects on cards
- Responsive grid layout

**Card Components:**
```
┌────────────────────┐
│  Course Image      │
├────────────────────┤
│ Course Title       │
│ Instructor: Name   │
│ Price: $0          │
│ Progress: 0%       │
│ [Continue Course]  │
├────────────────────┤
│ In Progress        │
└────────────────────┘
```

---

### 3. Course Progress/Details (`/dashboard/student/my-enrollments/[id]`)
**Type:** Client Component
**Route Param:** `id` = course ID

**Displays:**
- Table of assignments for the course
- Columns: Title, Description, Deadline, Status, Actions
- Expandable assignment details
- Submission input for each assignment

**Features:**

#### Assignment Table
| Column | Content |
|--------|---------|
| Title | Assignment name |
| Description | Brief description |
| Deadline | Due date (or "No deadline") |
| Status | Submitted ✓ or Pending |
| Actions | View/Hide button |

#### Expanded View
When clicked, shows:
- Full assignment description
- Previous submission (if exists) with status
- Instructor feedback (if provided)
- Submission form (textarea)
- Submit button

**Submission Logic:**
1. User enters submission text
2. Click "Submit" button
3. Server action saves to AssignmentSubmission
4. Submission count incremented
5. Status updates to "Submitted"
6. Success message shown

---

### 4. Profile Page (`/dashboard/student/profile`)
**Type:** Server Component

**Displays:**
- Profile picture and name
- User information (read-only):
  - Name
  - Email
  - Phone
  - Date of Birth
  - Address, City, State, Country, Zip Code
  - Bio

**Features:**
- "Edit Profile" button (links to edit page)
- Account information section
- Member since date
- Organized grid layout

---

### 5. Reviews Page (`/dashboard/student/reviews`)
**Type:** Client Component

**Purpose:** Allow students to leave Teaching Evaluation Reports (TER)

**Displays:**
- Card grid of enrolled courses
- Course image, title, instructor name
- Review status indicator
- "Write Review" button (or "Already Reviewed")

**Features:**
- Shows only completed or ongoing courses
- Tracks which courses have been reviewed
- Integrates with TeachingEvaluationModal

---

## Server Actions (`app/actions/student.js`)

### Get Enrolled Courses
```javascript
getEnrolledCourses()
// Returns: Array of enrollments with course details
// Filters: ACTIVE and COMPLETED enrollments only
```

### Get Course Details
```javascript
getCourseDetails(courseId)
// Returns: Full course details with modules, lessons, assignments
// Check: Verifies user enrollment
```

### Get Course Assignments
```javascript
getCourseAssignments(courseId)
// Returns: All assignments with submission data
// Includes: Student's previous submissions
```

### Submit Assignment
```javascript
submitAssignment(assignmentId, content, attachmentUrl)
// Validates: Required fields
// Creates/Updates: AssignmentSubmission record
// Returns: Success message or error
```

### Get Course Progress
```javascript
getCourseProgress(courseId)
// Returns: Progress percentage and stats
// Calculates: Completed lessons / Total lessons
```

### Save Course Review
```javascript
saveCourseReview(courseId, rating, comment)
// Validates: Rating 1-5, comment required
// Creates/Updates: CourseFeedback record
// Recalculates: Course average rating
```

### Get Course Reviews
```javascript
getCourseReviews(courseId)
// Returns: All reviews for course
// Includes: User name and image
// Orders: Most recent first
```

### Check User Review
```javascript
checkUserReview(courseId)
// Returns: User's review or null
// Used: To determine if user already reviewed
```

---

## Components

### TeachingEvaluationModal (`components/TeachingEvaluationModal.js`)
**Type:** Client Component (Modal)

**Props:**
- `courseId` - Course to review
- `onClose` - Callback when modal closes
- `initialReview` - Existing review (if any)

**Features:**
- Rating component (5-star selector)
- Textarea for feedback
- Form validation
- Success message with 1.5s auto-close
- Error handling

**Flow:**
1. User clicks "Write Review"
2. Modal opens
3. User selects rating (1-5 stars)
4. User types feedback
5. Click "Submit Review"
6. Server action saves review
7. Success message shows
8. Modal closes and page refreshes

---

### RatingComponent (`components/RatingComponent.js`)
**Type:** Client Component

**Props:**
- `value` - Current rating (0-5)
- `onChange` - Callback when rating changes
- `readonly` - Disable interaction if true

**Features:**
- 5 clickable stars (★)
- Hover effects
- Shows "X/5" text
- Yellow when selected, gray otherwise
- Disabled state available

---

## Database Models

### Enrollment
```prisma
model Enrollment {
  id              String
  userId          String
  courseId        String
  status          EnrollmentStatus    // ACTIVE, COMPLETED, DROPPED, PAUSED
  progress        Float               // 0-100 percentage
  completionDate  DateTime?
  enrolledAt      DateTime
  updatedAt       DateTime
}
```

### AssignmentSubmission
```prisma
model AssignmentSubmission {
  id              String
  assignmentId    String
  userId          String
  content         String              // Submission text
  attachmentUrl   String?             // Optional file
  score           Int?
  feedback        String?             // Instructor feedback
  status          String              // PENDING, GRADED, etc.
  submittedAt     DateTime
  gradedAt        DateTime?
  updatedAt       DateTime
}
```

### CourseFeedback
```prisma
model CourseFeedback {
  id              String
  courseId        String
  userId          String
  rating          Int                 // 1-5
  comment         String              // Feedback text
  createdAt       DateTime
  updatedAt       DateTime
  
  @@unique([courseId, userId])        // One review per user per course
}
```

---

## Workflow Diagrams

### Student Learning Flow
```
Student Dashboard
    ↓
My Enrolled Courses Page
    ↓
[Select Course]
    ↓
Course Progress/Assignments Page
    ↓
┌─────────────────────────────┐
│ View Assignments Table      │
├─────────────────────────────┤
│ [Click "View" on Assignment]│
│         ↓                   │
│ Expand Assignment Details   │
│ - Full description          │
│ - Previous submission (if)  │
│ - Feedback from instructor  │
│ - Submission textarea       │
│         ↓                   │
│ Enter submission text       │
│ Click "Submit"              │
│         ↓                   │
│ Server saves submission     │
│ Success message shown       │
└─────────────────────────────┘
```

### Review/TER Flow
```
My Enrolled Courses
    ↓
Reviews Page
    ↓
[Card Grid of Courses]
    ↓
[Click "Write Review"]
    ↓
TER Modal Opens
    ↓
1. Select Rating (1-5 stars)
2. Type Feedback
3. Click "Submit Review"
    ↓
Validation
- Rating: 1-5 ✓
- Comment: Not empty ✓
    ↓
Save to Database
    ↓
Update Course Rating
(Average of all reviews)
    ↓
Show Success Message
    ↓
Close Modal
```

---

## Key Features

✅ **Assignment Submission**
- Create/Update submissions
- Save submission timestamp
- Store feedback from instructors
- Display submission status

✅ **Course Reviews (TER)**
- 5-star rating system
- Text feedback with character limit
- One review per student per course
- Auto-calculated course average rating
- Display on course pages and homepage

✅ **Progress Tracking**
- Calculate course completion percentage
- Track enrolled lessons
- Show assignment submission status
- Display instructor feedback

✅ **Profile Management**
- View complete profile information
- Link to edit profile page (to be implemented)
- Display account metadata

✅ **Responsive Design**
- Mobile-friendly layout
- Sidebar navigation (hidden on small screens)
- Flexible card grid layouts
- Touch-friendly buttons

---

## Testing Checklist

- [ ] Navigate to /dashboard/student without auth → redirect to signin
- [ ] View /dashboard/student/my-enrollments → shows enrolled courses
- [ ] Empty courses page → shows empty state with link to browse
- [ ] Click "Continue Course" → goes to assignments page
- [ ] Assignments page → shows table of assignments
- [ ] Click "View" on assignment → expands details
- [ ] Enter submission and click "Submit" → saves and shows success
- [ ] Check submission status → updates to "Submitted"
- [ ] View /dashboard/student/profile → shows user info
- [ ] Navigate to /dashboard/student/reviews → shows courses
- [ ] Click "Write Review" → modal opens
- [ ] Rate course and submit → saves feedback
- [ ] Verify review shows on course pages
- [ ] Check course rating updates on homepage

---

## Styling

All components use:
- **Tailwind CSS** for styling
- **Consistent colors:**
  - Primary: Blue (hover, active states)
  - Success: Green (submitted, approved)
  - Pending: Yellow (pending submissions)
  - Danger: Red (errors)
- **Consistent spacing:** 6-unit Tailwind spacing
- **Rounded corners:** lg (large) for cards and modals
- **Shadows:** sm for cards, lg for modals

---

## Future Enhancements

- [ ] Edit profile page
- [ ] Certificate generation on completion
- [ ] Progress notifications
- [ ] Discussion forum per course
- [ ] Assignment grading feedback display
- [ ] Export progress report
- [ ] Quiz attempts tracking
- [ ] Learning path recommendations
- [ ] Peer review system
