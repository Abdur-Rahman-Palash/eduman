"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

/**
 * Create a new course (instructor/admin only)
 */
export async function createCourse(formData, userId) {
  try {
    // Verify user is instructor or admin
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || !["SUPER_ADMIN", "ADMIN", "INSTRUCTOR"].includes(user.role)) {
      return { error: "Unauthorized" };
    }

    const { title, description, category, level, price } = formData;

    if (!title || !category) {
      return { error: "Title and category are required" };
    }

    // Generate slug
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const course = await prisma.course.create({
      data: {
        title,
        slug,
        description,
        category,
        level: level || "BEGINNER",
        price: price ? parseInt(price) : 0,
        isPaid: price ? true : false,
        instructorId: userId,
      },
    });

    revalidatePath("/instructor/courses");
    return { success: true, course };
  } catch (error) {
    console.error("Create course error:", error);
    return { error: "Failed to create course" };
  }
}

/**
 * Update course
 */
export async function updateCourse(courseId, formData, userId) {
  try {
    // Verify ownership or admin
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) {
      return { error: "Course not found" };
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (course.instructorId !== userId && user.role !== "SUPER_ADMIN" && user.role !== "ADMIN") {
      return { error: "Unauthorized" };
    }

    const updateData = {};
    const allowedFields = ["title", "description", "category", "level", "price", "image", "metaTitle", "metaDescription", "metaKeywords"];

    for (const field of allowedFields) {
      if (field in formData) {
        if (field === "price") {
          updateData[field] = parseInt(formData[field]);
          updateData.isPaid = parseInt(formData[field]) > 0;
        } else {
          updateData[field] = formData[field];
        }
      }
    }

    const updatedCourse = await prisma.course.update({
      where: { id: courseId },
      data: updateData,
    });

    revalidatePath(`/instructor/courses/${courseId}`);
    return { success: true, course: updatedCourse };
  } catch (error) {
    console.error("Update course error:", error);
    return { error: "Failed to update course" };
  }
}

/**
 * Publish course
 */
export async function publishCourse(courseId, userId) {
  try {
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) {
      return { error: "Course not found" };
    }

    if (course.instructorId !== userId) {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!["SUPER_ADMIN", "ADMIN"].includes(user.role)) {
        return { error: "Unauthorized" };
      }
    }

    const updatedCourse = await prisma.course.update({
      where: { id: courseId },
      data: { status: "PUBLISHED" },
    });

    revalidatePath("/courses");
    return { success: true, course: updatedCourse };
  } catch (error) {
    console.error("Publish course error:", error);
    return { error: "Failed to publish course" };
  }
}

/**
 * Get courses (with filtering)
 */
export async function getCourses(filters = {}) {
  try {
    const { category, level, instructor, search, limit = 20, offset = 0, published = true } = filters;

    const where = published ? { status: "PUBLISHED" } : {};

    if (category) where.category = category;
    if (level) where.level = level;
    if (instructor) where.instructorId = instructor;
    
    // Add search functionality
    if (search && search.trim()) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { category: { contains: search, mode: "insensitive" } },
      ];
    }

    const courses = await prisma.course.findMany({
      where,
      include: {
        instructor: { select: { id: true, name: true, image: true } },
        _count: { select: { enrollments: true } },
      },
      take: limit,
      skip: offset,
      orderBy: { createdAt: "desc" },
    });

    const total = await prisma.course.count({ where });

    return { success: true, courses, total };
  } catch (error) {
    console.error("Get courses error:", error);
    return { error: "Failed to fetch courses" };
  }
}

/**
 * Get single course with modules and lessons
 */
export async function getCourseDetail(courseId) {
  try {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        instructor: true,
        modules: {
          include: {
            lessons: {
              orderBy: { order: "asc" },
            },
          },
          orderBy: { order: "asc" },
        },
        _count: {
          select: { enrollments: true, feedback: true },
        },
      },
    });

    if (!course) {
      return { error: "Course not found" };
    }

    return { success: true, course };
  } catch (error) {
    console.error("Get course detail error:", error);
    return { error: "Failed to fetch course" };
  }
}

/**
 * Enroll in course
 */
export async function enrollCourse(courseId, userId) {
  try {
    // Check if already enrolled
    const existing = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });

    if (existing) {
      return { error: "Already enrolled in this course" };
    }

    const enrollment = await prisma.enrollment.create({
      data: { userId, courseId },
    });

    // Update course enrollment count
    await prisma.course.update({
      where: { id: courseId },
      data: { enrollmentCount: { increment: 1 } },
    });

    revalidatePath(`/courses/${courseId}`);
    return { success: true, enrollment };
  } catch (error) {
    console.error("Enroll error:", error);
    return { error: "Failed to enroll in course" };
  }
}

/**
 * Get user enrollments
 */
export async function getUserEnrollments(userId) {
  try {
    const enrollments = await prisma.enrollment.findMany({
      where: { userId },
      include: {
        course: {
          include: {
            instructor: { select: { name: true, image: true } },
            modules: { select: { id: true } },
          },
        },
      },
      orderBy: { enrolledAt: "desc" },
    });

    return { success: true, enrollments };
  } catch (error) {
    console.error("Get enrollments error:", error);
    return { error: "Failed to fetch enrollments" };
  }
}

/**
 * Create course module
 */
export async function createModule(courseId, formData, userId) {
  try {
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course || (course.instructorId !== userId)) {
      return { error: "Unauthorized" };
    }

    const { title, description } = formData;
    if (!title) {
      return { error: "Title is required" };
    }

    const order = await prisma.courseModule.count({ where: { courseId } });

    const module = await prisma.courseModule.create({
      data: { courseId, title, description, order: order + 1 },
    });

    revalidatePath(`/instructor/courses/${courseId}`);
    return { success: true, module };
  } catch (error) {
    console.error("Create module error:", error);
    return { error: "Failed to create module" };
  }
}

/**
 * Create lesson
 */
export async function createLesson(moduleId, formData, userId) {
  try {
    const module = await prisma.courseModule.findUnique({
      where: { id: moduleId },
      include: { course: true },
    });

    if (!module || module.course.instructorId !== userId) {
      return { error: "Unauthorized" };
    }

    const { title, description, type, content, videoUrl, duration } = formData;
    if (!title || !type) {
      return { error: "Title and type are required" };
    }

    const order = await prisma.lesson.count({ where: { moduleId } });

    const lesson = await prisma.lesson.create({
      data: {
        moduleId,
        title,
        description,
        type,
        content,
        videoUrl,
        duration: duration ? parseInt(duration) : null,
        order: order + 1,
      },
    });

    revalidatePath(`/instructor/courses/${module.courseId}`);
    return { success: true, lesson };
  } catch (error) {
    console.error("Create lesson error:", error);
    return { error: "Failed to create lesson" };
  }
}

/**
 * Mark lesson as complete
 */
export async function markLessonComplete(lessonId, userId) {
  try {
    const progress = await prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      create: { userId, lessonId, isCompleted: true, progress: 100, completedAt: new Date() },
      update: { isCompleted: true, progress: 100, completedAt: new Date() },
    });

    revalidatePath("/dashboard");
    return { success: true, progress };
  } catch (error) {
    console.error("Mark lesson error:", error);
    return { error: "Failed to mark lesson as complete" };
  }
}

/**
 * Get course feedback
 */
export async function getCourseFeedback(courseId) {
  try {
    const feedback = await prisma.courseFeedback.findMany({
      where: { courseId },
      include: { user: { select: { name: true, image: true } } },
      orderBy: { createdAt: "desc" },
    });

    const avgRating = await prisma.courseFeedback.aggregate({
      where: { courseId },
      _avg: { rating: true },
      _count: true,
    });

    return { success: true, feedback, stats: avgRating };
  } catch (error) {
    console.error("Get feedback error:", error);
    return { error: "Failed to fetch feedback" };
  }
}

/**
 * Submit course feedback
 */
export async function submitFeedback(courseId, userId, rating, comment) {
  try {
    if (rating < 1 || rating > 5) {
      return { error: "Rating must be between 1 and 5" };
    }

    const feedback = await prisma.courseFeedback.upsert({
      where: { courseId_userId: { courseId, userId } },
      create: { courseId, userId, rating, comment },
      update: { rating, comment },
    });

    // Update course rating
    const stats = await prisma.courseFeedback.aggregate({
      where: { courseId },
      _avg: { rating: true },
      _count: true,
    });

    await prisma.course.update({
      where: { id: courseId },
      data: { rating: stats._avg.rating || 0, ratingCount: stats._count },
    });

    revalidatePath(`/courses/${courseId}`);
    return { success: true, feedback };
  } catch (error) {
    console.error("Submit feedback error:", error);
    return { error: "Failed to submit feedback" };
  }
}
