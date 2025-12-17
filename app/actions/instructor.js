"use server";

import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

const COURSE_CATEGORIES = [
  "Web Development",
  "Mobile Development",
  "Data Science",
  "Machine Learning",
  "UI/UX Design",
  "Business",
  "Marketing",
  "Photography",
  "Video Production",
  "Music Production",
];

export async function getInstructorApplicationStatus() {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true, instructorApplication: true },
  });

  return {
    isInstructor: user?.role === "INSTRUCTOR",
    application: user?.instructorApplication,
  };
}

export async function submitInstructorApplication(formData) {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true, email: true, instructorApplication: true },
  });

  if (user?.role === "INSTRUCTOR") {
    throw new Error("Already an instructor");
  }

  const { name, profileImage, experienceLevel, title, category } = formData;

  if (!name || !experienceLevel || !title || !category) {
    throw new Error("Missing required fields");
  }

  if (!COURSE_CATEGORIES.includes(category)) {
    throw new Error("Invalid category");
  }

  if (!["BEGINNER", "MID", "EXPERIENCED"].includes(experienceLevel)) {
    throw new Error("Invalid experience level");
  }

  // Delete existing pending/rejected application if exists
  if (user?.instructorApplication) {
    await prisma.instructorApplication.delete({
      where: { id: user.instructorApplication.id },
    });
  }

  // Create new application
  const application = await prisma.instructorApplication.create({
    data: {
      userId: session.user.id,
      name,
      profileImage: profileImage || null,
      experienceLevel,
      title,
      category,
      status: "PENDING",
    },
  });

  return {
    success: true,
    application,
    message: "Application submitted successfully. Please wait for admin approval.",
  };
}

export async function getCourseCategories() {
  return COURSE_CATEGORIES;
}
